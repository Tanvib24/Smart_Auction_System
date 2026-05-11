import mongoose from 'mongoose';

const auctionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  basePrice: {
    type: Number,
    required: true,
    min: 0
  },
  currentBid: {
    type: Number,
    default: function() {
      return this.basePrice;
    }
  },
  highestBidder: {
    type: String,
    default: null
  },
  highestBidderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: {
    type: Date,
    required: true
  },
  originalEndTime: {
    type: Date  // Tracks the original end time before any extensions
  },
  extensionCount: {
    type: Number,
    default: 0  // How many times the auction was extended
  },
  status: {
    type: String,
    enum: ['active', 'closed'],
    default: 'active'
  }
}, {
  timestamps: true
});

const Auction = mongoose.model('Auction', auctionSchema);

export default Auction;
