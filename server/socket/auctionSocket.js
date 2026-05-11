import { saveAndBroadcast } from '../controllers/chatController.js';

// Tracks active users per auction room: { auctionId: Set(socketIds) }
const auctionRooms = {};

export const registerAuctionSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`[Socket] Connected: ${socket.id}`);

    // --- JOIN AUCTION ROOM ---
    socket.on('joinAuction', ({ auctionId, userId }) => {
      socket.join(auctionId);
      socket.data.userId = userId;
      socket.data.auctionId = auctionId;

      if (!auctionRooms[auctionId]) auctionRooms[auctionId] = new Set();
      auctionRooms[auctionId].add(socket.id);

      const viewerCount = auctionRooms[auctionId].size;

      io.to(auctionId).emit('roomUpdate', {
        event: 'userJoined',
        viewerCount,
        message: `Someone joined the auction`
      });

      console.log(`[Socket] ${socket.id} joined auction ${auctionId} | viewers: ${viewerCount}`);
    });

    // --- CHAT MESSAGE ---
    socket.on('sendMessage', async ({ auctionId, userId, message, type }) => {
      if (!auctionId || !userId || !message?.trim()) return;

      // Basic length guard
      if (message.trim().length > 300) return;

      try {
        await saveAndBroadcast(io, auctionId, userId, message.trim(), type || 'message');
      } catch (err) {
        console.error('[Chat] Failed to save message:', err.message);
      }
    });

    // --- LEAVE AUCTION ROOM ---
    socket.on('leaveAuction', ({ auctionId }) => {
      _leaveRoom(socket, io, auctionId);
    });

    // --- DISCONNECT ---
    socket.on('disconnect', () => {
      const { auctionId } = socket.data;
      if (auctionId) _leaveRoom(socket, io, auctionId);
      console.log(`[Socket] Disconnected: ${socket.id}`);
    });
  });
};

// Helper: clean up room on leave/disconnect
const _leaveRoom = (socket, io, auctionId) => {
  socket.leave(auctionId);

  if (auctionRooms[auctionId]) {
    auctionRooms[auctionId].delete(socket.id);
    const viewerCount = auctionRooms[auctionId].size;

    if (viewerCount === 0) {
      delete auctionRooms[auctionId];
    } else {
      io.to(auctionId).emit('roomUpdate', {
        event: 'userLeft',
        viewerCount
      });
    }
  }
};

// Get viewer count for an auction
export const getViewerCount = (auctionId) => {
  return auctionRooms[auctionId]?.size || 0;
};
