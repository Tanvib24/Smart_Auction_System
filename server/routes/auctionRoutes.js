import express from 'express';
import { 
  createAuction, 
  getAllAuctions, 
  getAuctionById, 
  placeBid,
  getBidHistory
} from '../controllers/auctionController.js';
import { getChatHistory } from '../controllers/chatController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

// Public
router.get('/auctions', getAllAuctions);
router.get('/auctions/:id', getAuctionById);
router.get('/auctions/:id/bids', getBidHistory);
router.get('/auctions/:id/chat', protect, getChatHistory);

// Creator only
router.post('/auctions',
  protect,
  authorize('creator'),
  validate({
    title:       { required: true, type: 'string', maxLength: 100 },
    description: { required: true, type: 'string', maxLength: 500 },
    basePrice:   { required: true, type: 'number', min: 0 },
    endTime:     { required: true, type: 'date' }
  }),
  createAuction
);

// Bidder only
router.post('/bids',
  protect,
  authorize('bidder'),
  validate({
    auctionId: { required: true, type: 'string' },
    bidAmount:  { required: true, type: 'number', min: 0 }
  }),
  placeBid
);

export default router;
