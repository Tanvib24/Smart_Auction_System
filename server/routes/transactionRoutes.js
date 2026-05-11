import express from 'express';
import { getMyTransactions, getAuctionTransaction, completePayment } from '../controllers/transactionController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/my', protect, getMyTransactions);
router.get('/auction/:id', protect, getAuctionTransaction);
router.patch('/:id/complete', protect, completePayment);

export default router;
