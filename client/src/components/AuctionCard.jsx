import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';

const AuctionCard = ({ auction }) => {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeRemaining(auction.endTime));
    }, 1000);
    return () => clearInterval(timer);
  }, [auction.endTime]);

  const getTimeRemaining = (endTime) => {
    const diff = new Date(endTime) - new Date();
    if (diff <= 0) return 'Ended';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  return (
    <Link 
      to={`/auction/${auction._id}`}
      className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 p-6 transform hover:-translate-y-1"
    >
      <div className="flex justify-between items-start mb-3">
        <h2 className="text-xl font-bold text-gray-800 line-clamp-1">{auction.title}</h2>
        <span className={`px-3 py-1 rounded text-xs font-semibold whitespace-nowrap ml-2 ${
          auction.status === 'active' 
            ? 'bg-green-100 text-green-800' 
            : 'bg-gray-100 text-gray-800'
        }`}>
          {auction.status.toUpperCase()}
        </span>
      </div>
      
      <p className="text-gray-600 mb-4 line-clamp-2 text-sm">{auction.description}</p>
      
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-gray-500 text-sm">Current Bid:</span>
          <span className="font-bold text-blue-600 text-lg">${auction.currentBid}</span>
        </div>
        
        {auction.highestBidder && (
          <div className="flex justify-between items-center">
            <span className="text-gray-500 text-sm">Highest Bidder:</span>
            <span className="text-sm text-gray-700 truncate max-w-[150px]">{auction.highestBidder}</span>
          </div>
        )}
        
        <div className="flex justify-between items-center pt-2 border-t">
          <span className="text-gray-500 text-sm">Time Left:</span>
          <span className={`font-semibold text-sm ${
            timeLeft === 'Ended' ? 'text-gray-500' : 'text-orange-600'
          }`}>
            {timeLeft}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default AuctionCard;
