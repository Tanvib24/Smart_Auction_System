import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import AuctionCard from '../components/AuctionCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const HomePage = () => {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // all, active, closed

  useEffect(() => {
    fetchAuctions();
    // Refresh auctions every 30 seconds
    const interval = setInterval(fetchAuctions, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchAuctions = async () => {
    try {
      setLoading(true);
      const response = await api.get('/auctions');
      setAuctions(response.data.data);
      setError(null);
    } catch (err) {
      setError('Failed to load auctions. Please check your connection.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredAuctions = auctions.filter(auction => {
    if (filter === 'all') return true;
    return auction.status === filter;
  });

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <LoadingSpinner message="Loading auctions..." />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">Auction Marketplace</h1>
          <p className="text-gray-600">
            {filteredAuctions.length} {filter === 'all' ? 'total' : filter} auction{filteredAuctions.length !== 1 ? 's' : ''}
          </p>
        </div>
        
        <div className="flex gap-3">
          <div className="flex gap-2 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded transition ${
                filter === 'all' 
                  ? 'bg-white shadow text-blue-600 font-semibold' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('active')}
              className={`px-4 py-2 rounded transition ${
                filter === 'active' 
                  ? 'bg-white shadow text-blue-600 font-semibold' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setFilter('closed')}
              className={`px-4 py-2 rounded transition ${
                filter === 'closed' 
                  ? 'bg-white shadow text-blue-600 font-semibold' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Closed
            </button>
          </div>
          
          <Link 
            to="/create" 
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition whitespace-nowrap"
          >
            + Create Auction
          </Link>
        </div>
      </div>

      {error && (
        <ErrorMessage message={error} onRetry={fetchAuctions} />
      )}

      {filteredAuctions.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <div className="text-6xl mb-4">🔨</div>
          <p className="text-gray-500 text-lg mb-4">
            {filter === 'all' 
              ? 'No auctions available yet' 
              : `No ${filter} auctions`}
          </p>
          {filter === 'all' && (
            <Link 
              to="/create" 
              className="text-blue-600 hover:underline font-semibold"
            >
              Create the first auction →
            </Link>
          )}
          {filter !== 'all' && (
            <button
              onClick={() => setFilter('all')}
              className="text-blue-600 hover:underline font-semibold"
            >
              View all auctions →
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAuctions.map((auction) => (
            <AuctionCard key={auction._id} auction={auction} />
          ))}
        </div>
      )}
    </div>
  );
};

export default HomePage;
