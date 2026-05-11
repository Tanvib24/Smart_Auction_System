import mongoose from 'mongoose';

const bidSchema = new mongoose.Schema({
  auctionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Auction',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true                // real ID — never exposed via API
  },
  userAlias: {
    type: String,
    required: true                // e.g. "Bidder#4821" — shown in UI
  },
  bidAmount: {
    type: Number,
    required: true,
    min: 0
  },
  isWinning: {
    type: Boolean,
    default: false   // Marked true for the current highest bid
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for fast history queries per auction
bidSchema.index({ auctionId: 1, timestamp: -1 });

const Bid = mongoose.model('Bid', bidSchema);

export default Bid;
