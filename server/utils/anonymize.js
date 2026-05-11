// Generate a consistent anonymous alias from a userId string
// Same userId always produces the same alias — no randomness
export const getAlias = (userId) => {
  // Simple hash: sum char codes, mod to 4-digit number
  let hash = 0;
  const str = userId.toString();
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) & 0xffff;
  }
  return `Bidder#${String(hash).padStart(4, '0')}`;
};
