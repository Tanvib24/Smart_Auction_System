import Auction from '../models/Auction.js';
import { finalizeAuction } from './closeAuction.js';

// Check single auction — finalize if expired
export const checkAuctionStatus = async (auction, io = null) => {
  if (auction.status === 'active' && new Date() > new Date(auction.endTime)) {
    await finalizeAuction(auction, io);
    return true;
  }
  return false;
};

// Validate bid amount
export const validateBid = (bidAmount, currentBid, basePrice) => {
  const minBid = Math.max(currentBid, basePrice);
  if (bidAmount <= minBid) {
    return { valid: false, message: `Bid must be higher than $${minBid}` };
  }
  return { valid: true };
};

// Auto-extension: if bid placed in last 30 seconds → extend by 2 minutes
// Returns { extended: bool, newEndTime, secondsLeft }
export const applyAutoExtension = async (auction) => {
  const now = new Date();
  const endTime = new Date(auction.endTime);
  const secondsLeft = Math.floor((endTime - now) / 1000);

  if (secondsLeft <= 30 && secondsLeft > 0) {
    // Save original end time on first extension
    if (!auction.originalEndTime) {
      auction.originalEndTime = auction.endTime;
    }

    // Extend by 2 minutes
    const newEndTime = new Date(endTime.getTime() + 2 * 60 * 1000);
    auction.endTime = newEndTime;
    auction.extensionCount = (auction.extensionCount || 0) + 1;
    await auction.save();

    console.log(`[Timer] Auction ${auction._id} extended by 2 min (extension #${auction.extensionCount})`);

    return {
      extended: true,
      newEndTime: auction.endTime,
      extensionCount: auction.extensionCount,
      secondsLeft
    };
  }

  return { extended: false, newEndTime: auction.endTime, secondsLeft };
};

// Calculate time remaining for auction
export const getTimeRemaining = (endTime) => {
  const now = new Date();
  const end = new Date(endTime);
  const diff = end - now;

  if (diff <= 0) return { expired: true, timeLeft: 0 };

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return { expired: false, timeLeft: diff, days, hours, minutes, seconds };
};
