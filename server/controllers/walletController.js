import User from '../models/User.js';

// GET /api/wallet — get current user's wallet
export const getWallet = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('name wallet');
    res.status(200).json({
      success: true,
      data: {
        balance: user.wallet.balance,
        lockedAmount: user.wallet.lockedAmount,
        availableBalance: user.wallet.balance - user.wallet.lockedAmount
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/wallet/deposit — add funds
export const deposit = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than 0' });
    }

    const user = await User.findById(req.user._id);
    user.wallet.balance += parseFloat(amount);
    await user.save();

    res.status(200).json({
      success: true,
      message: `$${amount} deposited successfully`,
      data: {
        balance: user.wallet.balance,
        lockedAmount: user.wallet.lockedAmount,
        availableBalance: user.wallet.balance - user.wallet.lockedAmount
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Internal: lock funds when placing a bid
export const lockFunds = async (userId, amount) => {
  const user = await User.findById(userId);
  const available = user.wallet.balance - user.wallet.lockedAmount;

  if (available < amount) {
    throw new Error(`Insufficient balance. Available: $${available.toFixed(2)}`);
  }

  user.wallet.lockedAmount += amount;
  await user.save();
  return user;
};

// Internal: unlock previously locked funds (refund when outbid)
export const unlockFunds = async (userId, amount) => {
  const user = await User.findById(userId);
  user.wallet.lockedAmount = Math.max(0, user.wallet.lockedAmount - amount);
  await user.save();
  return user;
};
