import Transaction from '../models/Transaction.js';

// GET /api/transactions/my — bidder sees their own transactions
export const getMyTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ winnerId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('auctionId', 'title status');

    res.status(200).json({ success: true, data: transactions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/transactions/auction/:id — get transaction for a specific auction
export const getAuctionTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({ auctionId: req.params.id });
    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/transactions/:id/complete — simulate payment completion
export const completePayment = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }
    if (transaction.winnerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (transaction.paymentStatus === 'completed') {
      return res.status(400).json({ success: false, message: 'Already completed' });
    }

    transaction.paymentStatus = 'completed';
    await transaction.save();

    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
