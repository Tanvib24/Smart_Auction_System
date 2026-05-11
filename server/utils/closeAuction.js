import Auction from '../models/Auction.js';
import Transaction from '../models/Transaction.js';
import User from '../models/User.js';

// Close a single auction and create transaction record if there's a winner
export const finalizeAuction = async (auction, io = null) => {
  if (auction.status === 'closed') return null; // already closed

  auction.status = 'closed';
  await auction.save();

  let transaction = null;

  // Only create transaction if someone actually bid
  if (auction.highestBidderId) {
    // Deduct locked funds from winner's wallet (bid is now final)
    try {
      const winner = await User.findById(auction.highestBidderId);
      if (winner) {
        // Deduct from balance and release lock
        winner.wallet.balance -= auction.currentBid;
        winner.wallet.lockedAmount = Math.max(
          0,
          winner.wallet.lockedAmount - auction.currentBid
        );
        await winner.save();
      }
    } catch (err) {
      console.error('[PostAuction] Wallet deduction failed:', err.message);
    }

    // Create transaction record
    transaction = await Transaction.create({
      auctionId: auction._id,
      winnerId: auction.highestBidderId,
      winnerName: auction.highestBidder,  // already an alias
      finalAmount: auction.currentBid,
      auctionTitle: auction.title,
      paymentStatus: 'pending'
    });

    console.log(`[PostAuction] Auction "${auction.title}" closed. Winner: ${auction.highestBidder} — $${auction.currentBid}`);
  } else {
    console.log(`[PostAuction] Auction "${auction.title}" closed with no bids.`);
  }

  // Broadcast auction closed event to all users in the room
  if (io) {
    io.to(auction._id.toString()).emit('auctionClosed', {
      auctionId: auction._id,
      winner: auction.highestBidder || null,
      finalAmount: auction.currentBid,
      message: auction.highestBidder
        ? `Auction ended! Winner: ${auction.highestBidder} with $${auction.currentBid}`
        : 'Auction ended with no bids.'
    });
  }

  return transaction;
};

// Batch close all expired auctions (called by scheduler)
export const closeExpiredAuctions = async (io = null) => {
  try {
    const expired = await Auction.find({
      status: 'active',
      endTime: { $lt: new Date() }
    });

    for (const auction of expired) {
      await finalizeAuction(auction, io);
    }

    if (expired.length > 0) {
      console.log(`[Scheduler] Finalized ${expired.length} expired auctions`);
    }

    return expired.length;
  } catch (error) {
    console.error('[Scheduler] Error closing auctions:', error);
    return 0;
  }
};
