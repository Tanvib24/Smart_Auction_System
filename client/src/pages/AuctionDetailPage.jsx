import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import socket from '../api/socket';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import Notification from '../components/Notification';
import BidHistory from '../components/BidHistory';
import WalletWidget from '../components/WalletWidget';
import PostAuctionPanel from '../components/PostAuctionPanel';
import AuctionChat from '../components/AuctionChat';
import { useAuth } from '../context/AuthContext';

const AuctionDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Mirror server-side alias generation so we can detect own bids
  const getMyAlias = () => {
    if (!user?._id) return '';
    let hash = 0;
    const str = user._id.toString();
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) & 0xffff;
    }
    return `Bidder#${String(hash).padStart(4, '0')}`;
  };
  const [auction, setAuction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bidAmount, setBidAmount] = useState('');
  const [bidding, setBidding] = useState(false);
  const [bidError, setBidError] = useState(null);
  const [bidSuccess, setBidSuccess] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ text: '', isUrgent: false });
  const [notification, setNotification] = useState(null);
  const [bidRefresh, setBidRefresh] = useState(0);
  const [walletRefresh, setWalletRefresh] = useState(0);

  useEffect(() => {
    fetchAuction();

    socket.connect();
    socket.emit('joinAuction', { auctionId: id, userId: user?.name || 'Anonymous' });

    // Phase 1: structured bid update
    socket.on('bidUpdate', (data) => {
      setAuction(prev => prev ? {
        ...prev,
        currentBid: data.currentBid,
        highestBidder: data.highestBidder,
        endTime: data.endTime
      } : prev);

      // Phase 3: refresh bid history on every new bid
      setBidRefresh(prev => prev + 1);

      if (data.bid.userAlias !== getMyAlias()) {
        setNotification({
          message: `🔔 ${data.bid.userAlias} placed a bid of $${data.bid.bidAmount}`,
          type: 'warning'
        });
      }
    });

    // Phase 2: auction extended
    socket.on('auctionExtended', (data) => {
      setAuction(prev => prev ? { ...prev, endTime: data.newEndTime } : prev);
      setNotification({
        message: `⏱️ ${data.message}`,
        type: 'info'
      });
    });

    // Phase 6: auction closed
    socket.on('auctionClosed', (data) => {
      setAuction(prev => prev ? { ...prev, status: 'closed' } : prev);
      setWalletRefresh(prev => prev + 1);
      setNotification({
        message: data.winner ? `🏆 ${data.message}` : `🔒 ${data.message}`,
        type: data.winner ? 'success' : 'info'
      });
    });

    socket.on('roomUpdate', (data) => {
      console.log(`[Room] ${data.message || ''} | viewers: ${data.viewerCount}`);
    });

    return () => {
      socket.emit('leaveAuction', { auctionId: id });
      socket.off('bidUpdate');
      socket.off('auctionExtended');
      socket.off('auctionClosed');
      socket.off('roomUpdate');
      socket.disconnect();
    };
  }, [id]);

  // Countdown timer — updates every second, turns red in last 30s
  useEffect(() => {
    if (!auction) return;
    const timer = setInterval(() => {
      const diff = new Date(auction.endTime) - new Date();
      if (diff <= 0) {
        setTimeLeft({ text: 'Auction Ended', isUrgent: false });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      const isUrgent = diff <= 30000; // last 30 seconds
      setTimeLeft({
        text: `${days}d ${hours}h ${minutes}m ${seconds}s`,
        isUrgent
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [auction?.endTime]);

  const fetchAuction = async () => {
    try {
      const response = await api.get(`/auctions/${id}`);
      setAuction(response.data.data);
      setError(null);
    } catch (err) {
      setError('Failed to load auction. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceBid = async (e) => {
    e.preventDefault();
    setBidding(true);
    setBidError(null);
    setBidSuccess(false);

    try {
      const response = await api.post('/bids', {
        auctionId: id,
        bidAmount: parseFloat(bidAmount)
        // userId comes from JWT token on backend
      });

      if (response.data.success) {
        setBidSuccess(true);
        setBidAmount('');
        setBidRefresh(prev => prev + 1);
        setWalletRefresh(prev => prev + 1); // refresh wallet after bid
        setTimeout(() => setBidSuccess(false), 3000);
      }
    } catch (err) {
      setBidError(err.response?.data?.message || 'Failed to place bid. Please try again.');
    } finally {
      setBidding(false);
    }
  };

  if (loading) return <div className="container mx-auto px-4 py-8"><LoadingSpinner message="Loading auction details..." /></div>;

  if (error || !auction) return (
    <div className="container mx-auto px-4 py-8">
      <ErrorMessage message={error || 'Auction not found'} onRetry={fetchAuction} />
      <button onClick={() => navigate('/')} className="mt-4 text-blue-600 hover:underline">← Back to auctions</button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <button onClick={() => navigate('/')} className="text-blue-600 hover:underline mb-4 flex items-center">
        <span className="mr-1">←</span> Back to auctions
      </button>

      {notification && (
        <Notification message={notification.message} type={notification.type} onClose={() => setNotification(null)} />
      )}

      {/* Phase 5: Wallet widget for bidders only */}
      {user?.role === 'bidder' && (
        <WalletWidget refreshTrigger={walletRefresh} />
      )}

      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="flex justify-between items-start mb-6">
          <h1 className="text-4xl font-bold text-gray-800">{auction.title}</h1>
          <span className={`px-4 py-2 rounded text-sm font-semibold ${
            auction.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
          }`}>
            {auction.status.toUpperCase()}
          </span>
        </div>

        <p className="text-gray-600 text-lg mb-8">{auction.description}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg">
            <h3 className="text-gray-600 mb-2">Current Bid</h3>
            <p className="text-4xl font-bold text-blue-600">${auction.currentBid}</p>
            {auction.highestBidder && <p className="text-sm text-gray-600 mt-2">by {auction.highestBidder}</p>}
          </div>

          {/* Phase 2: timer turns red + pulses in last 30 seconds */}
          <div className={`p-6 rounded-lg transition-all ${
            timeLeft.isUrgent
              ? 'bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-400'
              : 'bg-gradient-to-br from-orange-50 to-orange-100'
          }`}>
            <h3 className="text-gray-600 mb-2 flex items-center gap-2">
              Time Remaining
              {timeLeft.isUrgent && <span className="animate-pulse text-red-600 text-xs font-bold">● ENDING SOON</span>}
            </h3>
            <p className={`text-2xl font-bold ${timeLeft.isUrgent ? 'text-red-600 animate-pulse' : 'text-orange-600'}`}>
              {timeLeft.text}
            </p>
            {auction.extensionCount > 0 && (
              <p className="text-xs text-blue-600 mt-2 font-semibold">
                ⏱️ Extended {auction.extensionCount}x
              </p>
            )}
            <p className="text-sm text-gray-600 mt-1">
              Ends {new Date(auction.endTime).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="mb-8 bg-gray-50 p-6 rounded-lg space-y-3">
          <div className="flex justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Starting Price:</span>
            <span className="font-semibold">${auction.basePrice}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Created:</span>
            <span className="font-semibold">{new Date(auction.createdAt).toLocaleString()}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-600">Auction ID:</span>
            <span className="font-mono text-sm text-gray-500">{auction._id}</span>
          </div>
        </div>

        {auction.status === 'active' && (
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-lg border-2 border-gray-200">
            <h2 className="text-2xl font-bold mb-4">Place Your Bid</h2>

            {bidSuccess && (
              <Notification message="Bid placed successfully! You are now the highest bidder." type="success" onClose={() => setBidSuccess(false)} duration={3000} />
            )}
            {bidError && (
              <Notification message={bidError} type="error" onClose={() => setBidError(null)} duration={5000} />
            )}

            <form onSubmit={handlePlaceBid} className="space-y-4">
              <div className="bg-blue-50 px-4 py-3 rounded-lg text-sm text-blue-800">
                Bidding as <span className="font-bold">{getMyAlias()}</span>
                <span className="ml-2 text-xs bg-blue-200 px-2 py-0.5 rounded-full">anonymous</span>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">Bid Amount ($) *</label>
                <input
                  type="number"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  required
                  min={auction.currentBid + 0.01}
                  step="0.01"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={`Minimum: $${auction.currentBid + 1}`}
                />
                <p className="text-sm text-gray-500 mt-1">Must be higher than current bid of ${auction.currentBid}</p>
              </div>

              <button
                type="submit"
                disabled={bidding}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {bidding ? 'Placing Bid...' : 'Place Bid'}
              </button>
            </form>
          </div>
        )}

        {auction.status === 'closed' && (
          <div className="bg-gradient-to-br from-gray-100 to-gray-200 p-8 rounded-lg text-center border-2 border-gray-300">
            <div className="text-5xl mb-4">🏆</div>
            <h2 className="text-2xl font-bold text-gray-700 mb-2">Auction Closed</h2>
            {auction.highestBidder ? (
              <div>
                <p className="text-gray-600 mb-2">Winner:</p>
                <p className="text-xl font-bold text-blue-600 mb-2">{auction.highestBidder}</p>
                <p className="text-gray-600">Winning bid: <span className="font-bold text-green-600">${auction.currentBid}</span></p>
              </div>
            ) : (
              <p className="text-gray-600">No bids were placed on this auction</p>
            )}
          </div>
        )}
      </div>

      {/* Phase 3: Bid History Panel */}
      <BidHistory auctionId={id} refreshTrigger={bidRefresh} myAlias={getMyAlias()} />

      {/* Phase 8: Live Chat */}
      <AuctionChat auctionId={id} myAlias={getMyAlias()} />

      {/* Phase 6: Post-auction transaction panel */}
      {auction.status === 'closed' && <PostAuctionPanel auctionId={id} />}
    </div>
  );
};

export default AuctionDetailPage;
