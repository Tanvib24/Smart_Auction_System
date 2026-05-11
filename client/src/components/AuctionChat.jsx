import { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import socket from '../api/socket';
import { useAuth } from '../context/AuthContext';

const AuctionChat = ({ auctionId, myAlias }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [type, setType] = useState('message');
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);

  // Load chat history on mount
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get(`/auctions/${auctionId}/chat`);
        setMessages(res.data.data);
      } catch (err) {
        console.error('Failed to load chat history');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [auctionId]);

  // Listen for incoming chat messages via socket
  useEffect(() => {
    socket.on('chatMessage', (msg) => {
      setMessages(prev => [...prev, msg]);
    });
    return () => socket.off('chatMessage');
  }, []);

  // Auto-scroll to bottom on new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    socket.emit('sendMessage', {
      auctionId,
      userId: user._id,
      message: input.trim(),
      type
    });

    setInput('');
    setType('message');
  };

  const formatTime = (ts) =>
    new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="bg-white rounded-lg shadow-md mt-6">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          💬 Live Chat
        </h2>
        <span className="text-xs text-gray-400">{messages.length} messages</span>
      </div>

      {/* Messages */}
      <div className="h-72 overflow-y-auto px-4 py-3 space-y-3 bg-gray-50">
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <span className="text-3xl mb-2">💬</span>
            <p className="text-sm">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.userAlias === myAlias;
            return (
              <div key={msg._id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs lg:max-w-md ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
                  {/* Alias + time */}
                  <div className={`flex items-center gap-2 mb-1 ${isOwn ? 'flex-row-reverse' : ''}`}>
                    <span className="text-xs font-semibold text-gray-600">
                      {isOwn ? 'You' : msg.userAlias}
                    </span>
                    {msg.type === 'question' && (
                      <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded">
                        ❓ Q
                      </span>
                    )}
                    <span className="text-xs text-gray-400">{formatTime(msg.createdAt)}</span>
                  </div>

                  {/* Bubble */}
                  <div className={`px-4 py-2 rounded-2xl text-sm break-words ${
                    isOwn
                      ? 'bg-blue-600 text-white rounded-tr-none'
                      : msg.type === 'question'
                        ? 'bg-yellow-50 border border-yellow-200 text-gray-800 rounded-tl-none'
                        : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'
                  }`}>
                    {msg.message}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="px-4 py-3 border-t bg-white rounded-b-lg">
        {/* Type toggle */}
        <div className="flex gap-2 mb-2">
          <button
            type="button"
            onClick={() => setType('message')}
            className={`text-xs px-3 py-1 rounded-full transition ${
              type === 'message'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            💬 Message
          </button>
          <button
            type="button"
            onClick={() => setType('question')}
            className={`text-xs px-3 py-1 rounded-full transition ${
              type === 'question'
                ? 'bg-yellow-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            ❓ Question
          </button>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            maxLength={300}
            placeholder={type === 'question' ? 'Ask a question...' : 'Type a message...'}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-1 text-right">{input.length}/300</p>
      </form>
    </div>
  );
};

export default AuctionChat;
