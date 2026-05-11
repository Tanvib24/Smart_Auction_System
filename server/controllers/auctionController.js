import Auction from '../models/Auction.js';
import Bid from '../models/Bid.js';
import User from '../models/User.js';
import { checkAuctionStatus, validateBid, applyAutoExtension } from '../utils/auctionHelper.js';
import { acquireLock, releaseLock } from '../utils/bidLock.js';
import { lockFunds, unlockFunds } from './walletController.js';
import { getAlias } from '../utils/anonymize.js';

// Create new auction — validation handled by middleware
export const createAuction = async (req, res, next) => {
  try {
    const { title, description, basePrice, endTime } = req.body;

    if (new Date(endTime) <= new Date()) {
      return res.status(400).json({ success: false, message: 'End time must be in the future' });
    }

    const auction = await Auction.create({ title, description, basePrice, endTime });
    res.status(201).json({ success: true, data: auction });
  } catch (error) {
    next(error);
  }
};

// Get all auctions
export const getAllAuctions = async (req, res, next) => {
  try {
    const auctions = await Auction.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: auctions.length, data: auctions });
  } catch (error) {
    next(error);
  }
};

// Get auction by ID
export const getAuctionById = async (req, res, next) => {
  try {
    const auction = await Auction.findById(req.params.id);
    if (!auction) {
      return res.status(404).json({ success: false, message: 'Auction not found' });
    }
    await checkAuctionStatus(auction);
    res.status(200).json({ success: true, data: auction });
  } catch (error) {
    next(error);
  }
};

// Place a bid — with race condition protection via in-memory lock
export const placeBid = async (req, res, next) => {
  const { auctionId, bidAmount } = req.body;
  const userId = req.user._id.toString();
  const alias = getAlias(userId);

  // Acquire lock — reject if another bid is already being processed
  if (!acquireLock(auctionId)) {
    return res.status(429).json({ success: false, message: 'Another bid is being processed. Try again.' });
  }

  try {
    const auction = await Auction.findById(auctionId);

    if (!auction) {
      return res.status(404).json({ success: false, message: 'Auction not found' });
    }
    if (auction.status !== 'active') {
      return res.status(400).json({ success: false, message: 'Auction is closed' });
    }

    const wasClosed = await checkAuctionStatus(auction);
    if (wasClosed) {
      return res.status(400).json({ success: false, message: 'Auction has ended' });
    }

    const bidValidation = validateBid(bidAmount, auction.currentBid, auction.basePrice);
    if (!bidValidation.valid) {
      return res.status(400).json({ success: false, message: bidValidation.message });
    }

    // --- WALLET: lock funds for new bidder ---
    try {
      await lockFunds(req.user._id, bidAmount);
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }

    // --- WALLET: refund previous highest bidder ---
    if (auction.highestBidder && auction.highestBidderId) {
      try {
        await unlockFunds(auction.highestBidderId, auction.currentBid);
      } catch (err) {
        console.error('[Wallet] Failed to refund previous bidder:', err.message);
      }
    }

    // Save bid record — store real userId internally, alias for display
    const bid = await Bid.create({
      auctionId,
      userId: req.user._id,       // real ID stored in DB
      userAlias: alias,           // masked name for display
      bidAmount,
      isWinning: true
    });

    // Mark previous winning bid as no longer winning
    await Bid.updateMany(
      { auctionId, _id: { $ne: bid._id } },
      { $set: { isWinning: false } }
    );

    // Update auction highest bid — store alias as highestBidder for display
    auction.currentBid = bidAmount;
    auction.highestBidder = alias;
    auction.highestBidderId = req.user._id;
    await auction.save();

    // Check and apply auto-extension if bid placed in last 30 seconds
    const extension = await applyAutoExtension(auction);

    // Broadcast structured event — alias used, never real name
    const io = req.app.get('io');
    io.to(auctionId).emit('bidUpdate', {
      event: 'newBid',
      auctionId,
      currentBid: auction.currentBid,
      highestBidder: auction.highestBidder, // alias
      endTime: auction.endTime,
      extended: extension.extended,
      extensionCount: auction.extensionCount,
      bid: {
        userAlias: alias,          // masked
        bidAmount: bid.bidAmount,
        timestamp: bid.timestamp
      }
    });

    // If extended, emit a separate clear event for UI alert
    if (extension.extended) {
      io.to(auctionId).emit('auctionExtended', {
        auctionId,
        newEndTime: extension.newEndTime,
        extensionCount: extension.extensionCount,
        message: `Auction extended by 2 minutes! (Extension #${extension.extensionCount})`
      });
    }

    res.status(201).json({ success: true, data: { bid, auction } });
  } catch (error) {
    next(error);
  } finally {
    releaseLock(auctionId);
  }
};

// Get bid history — returns alias, never real userId
export const getBidHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [bids, total] = await Promise.all([
      Bid.find({ auctionId: req.params.id })
        .select('-userId')
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Bid.countDocuments({ auctionId: req.params.id })
    ]);

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      data: bids
    });
  } catch (error) {
    next(error);
  }
};
