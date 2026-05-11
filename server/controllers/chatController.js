import ChatMessage from '../models/ChatMessage.js';
import { getAlias } from '../utils/anonymize.js';

// GET /api/auctions/:id/chat — load recent messages
export const getChatHistory = async (req, res) => {
  try {
    const messages = await ChatMessage.find({ auctionId: req.params.id })
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({ success: true, data: messages.reverse() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Called from socket — save and broadcast message
export const saveAndBroadcast = async (io, auctionId, userId, text, type = 'message') => {
  const alias = getAlias(userId);

  const msg = await ChatMessage.create({
    auctionId,
    userAlias: alias,
    message: text,
    type
  });

  io.to(auctionId).emit('chatMessage', {
    _id: msg._id,
    userAlias: alias,
    message: msg.message,
    type: msg.type,
    createdAt: msg.createdAt
  });

  return msg;
};
