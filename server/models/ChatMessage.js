import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema({
  auctionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Auction',
    required: true
  },
  userAlias: {
    type: String,
    required: true   // always anonymous alias
  },
  message: {
    type: String,
    required: true,
    trim: true,
    maxlength: 300
  },
  type: {
    type: String,
    enum: ['message', 'question'],
    default: 'message'
  }
}, { timestamps: true });

chatMessageSchema.index({ auctionId: 1, createdAt: 1 });

const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);
export default ChatMessage;
