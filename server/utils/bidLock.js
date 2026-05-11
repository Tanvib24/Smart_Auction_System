// In-memory lock map to prevent race conditions on bids
// Key: auctionId, Value: true (locked)
const locks = {};

export const acquireLock = (auctionId) => {
  if (locks[auctionId]) return false; // Already locked
  locks[auctionId] = true;
  return true;
};

export const releaseLock = (auctionId) => {
  delete locks[auctionId];
};
