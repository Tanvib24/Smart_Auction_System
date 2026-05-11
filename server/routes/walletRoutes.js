import express from 'express';
import { getWallet, deposit } from '../controllers/walletController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All wallet routes require login
router.get('/', protect, getWallet);
router.post('/deposit', protect, authorize('bidder'), deposit);

export default router;
