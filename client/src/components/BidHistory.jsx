import { useState, useEffect } from 'react';
import api from '../api/axios';

const BidHistory = ({ auctionId, refreshTrigger, myAlias }) => {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchBids();
  }, [auctionId, refreshTrigger]); // re-fetch when a new bid is placed

  const fetchBids = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/auctions/${auctionId}/bids?limit=10`);
      setBids(res.data.data);
      setTotal(res.data.total);
    } catch (err) {
      console.error('Failed to load bid history', err);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString([], {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mt-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-800">
          Bid History
        </h2>
        <span className="bg-blue-100 text-blue-800 text-sm font-semibold px-3 py-1 rounded-full">
          {total} bid{total !== 1 ? 's' : ''}
        </span>
      </div>

      {loading ? (
        <div className="flex justify-center py-6">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : bids.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">🔨</div>
          <p>No bids yet. Be the first to bid!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {bids.map((bid, index) => (
            <div
              key={bid._id}
              className={`flex items-center justify-between p-3 rounded-lg transition-all ${
                bid.isWinning
                  ? 'bg-green-50 border border-green-200'
                  : 'bg-gray-50 border border-gray-100'
              }`}
            >
              {/* Rank + user */}
              <div className="flex items-center gap-3">
                <span className={`text-sm font-bold w-6 text-center ${
                  index === 0 ? 'text-yellow-500' : 'text-gray-400'
                }`}>
                  {index === 0 ? '🥇' : `#${index + 1}`}
                </span>
                <div>
                  <p className="font-semibold text-gray-800 text-sm">
                    {bid.userAlias}
                    {bid.userAlias === myAlias && (
                      <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                        You
                      </span>
                    )}
                    {bid.isWinning && (
                      <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                        Winning
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatDate(bid.timestamp)} at {formatTime(bid.timestamp)}
                  </p>
                </div>
              </div>

              {/* Bid amount */}
              <span className={`font-bold text-lg ${
                bid.isWinning ? 'text-green-600' : 'text-gray-600'
              }`}>
                ${bid.bidAmount}
              </span>
            </div>
          ))}

          {total > 10 && (
            <p className="text-center text-sm text-gray-500 pt-2">
              Showing latest 10 of {total} bids
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default BidHistory;
