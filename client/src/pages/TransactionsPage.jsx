import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';

const TransactionsPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await api.get('/transactions/my');
      setTransactions(res.data.data);
    } catch (err) {
      console.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="container mx-auto px-4 py-8"><LoadingSpinner /></div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-3xl font-bold mb-6">My Transactions</h1>

      {transactions.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <div className="text-5xl mb-3">📋</div>
          <p className="text-gray-500">No transactions yet</p>
          <Link to="/" className="text-blue-600 hover:underline mt-2 block">Browse auctions →</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {transactions.map(tx => (
            <div key={tx._id} className="bg-white rounded-lg shadow-md p-5">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-bold text-gray-800">{tx.auctionTitle}</h3>
                  <p className="text-sm text-gray-500">
                    {new Date(tx.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  tx.paymentStatus === 'completed'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {tx.paymentStatus.toUpperCase()}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold text-green-600">${tx.finalAmount}</span>
                <Link
                  to={`/auction/${tx.auctionId?._id || tx.auctionId}`}
                  className="text-blue-600 hover:underline text-sm"
                >
                  View Auction →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TransactionsPage;
