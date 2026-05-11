import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const PostAuctionPanel = ({ auctionId }) => {
  const { user } = useAuth();
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchTransaction();
  }, [auctionId]);

  const fetchTransaction = async () => {
    try {
      const res = await api.get(`/transactions/auction/${auctionId}`);
      setTransaction(res.data.data);
    } catch (err) {
      console.error('Failed to load transaction');
    } finally {
      setLoading(false);
    }
  };

  const handleCompletePayment = async () => {
    setCompleting(true);
    try {
      const res = await api.patch(`/transactions/${transaction._id}/complete`);
      setTransaction(res.data.data);
      setMessage({ text: 'Payment marked as completed!', type: 'success' });
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed', type: 'error' });
    } finally {
      setCompleting(false);
    }
  };

  if (loading || !transaction) return null;

  const isWinner = user?._id === transaction.winnerId;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mt-6">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        📋 Transaction Record
      </h2>

      {message && (
        <div className={`text-sm px-3 py-2 rounded mb-4 ${
          message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {message.text}
        </div>
      )}

      <div className="space-y-3">
        <div className="flex justify-between py-2 border-b">
          <span className="text-gray-500">Item</span>
          <span className="font-semibold">{transaction.auctionTitle}</span>
        </div>
        <div className="flex justify-between py-2 border-b">
          <span className="text-gray-500">Winner</span>
          <span className="font-semibold text-blue-600">{transaction.winnerName}</span>
        </div>
        <div className="flex justify-between py-2 border-b">
          <span className="text-gray-500">Final Amount</span>
          <span className="font-bold text-green-600 text-lg">${transaction.finalAmount}</span>
        </div>
        <div className="flex justify-between py-2 border-b">
          <span className="text-gray-500">Payment Status</span>
          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
            transaction.paymentStatus === 'completed'
              ? 'bg-green-100 text-green-700'
              : 'bg-yellow-100 text-yellow-700'
          }`}>
            {transaction.paymentStatus.toUpperCase()}
          </span>
        </div>
        <div className="flex justify-between py-2">
          <span className="text-gray-500">Date</span>
          <span className="text-sm text-gray-600">
            {new Date(transaction.createdAt).toLocaleString()}
          </span>
        </div>
      </div>

      {/* Winner can simulate completing payment */}
      {isWinner && transaction.paymentStatus === 'pending' && (
        <button
          onClick={handleCompletePayment}
          disabled={completing}
          className="mt-5 w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition disabled:bg-gray-400"
        >
          {completing ? 'Processing...' : '✓ Complete Payment'}
        </button>
      )}

      {transaction.paymentStatus === 'completed' && (
        <div className="mt-4 text-center text-green-600 font-semibold">
          ✅ Payment Completed
        </div>
      )}
    </div>
  );
};

export default PostAuctionPanel;
