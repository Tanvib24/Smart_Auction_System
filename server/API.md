# Smart Auction Platform — API Reference

Base URL: `http://localhost:5000/api/v1`

## Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | Public | Register user |
| POST | `/auth/login` | Public | Login, returns JWT |
| GET | `/auth/me` | Protected | Get current user |

## Auctions
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/auctions` | Public | List all auctions |
| GET | `/auctions/:id` | Public | Get auction by ID |
| POST | `/auctions` | Creator | Create auction |

## Bids
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/bids` | Bidder | Place a bid |
| GET | `/auctions/:id/bids` | Public | Bid history |

## Wallet
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/wallet` | Protected | Get wallet balance |
| POST | `/wallet/deposit` | Bidder | Add funds |

## Transactions
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/transactions/my` | Protected | My won auctions |
| GET | `/transactions/auction/:id` | Protected | Auction transaction |
| PATCH | `/transactions/:id/complete` | Protected | Mark payment done |

## Chat
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/auctions/:id/chat` | Protected | Load chat history |

## Socket.IO Events
| Event | Direction | Payload |
|-------|-----------|---------|
| `joinAuction` | Client→Server | `{ auctionId, userId }` |
| `leaveAuction` | Client→Server | `{ auctionId }` |
| `sendMessage` | Client→Server | `{ auctionId, userId, message, type }` |
| `bidUpdate` | Server→Client | `{ currentBid, highestBidder, endTime, bid }` |
| `auctionExtended` | Server→Client | `{ newEndTime, extensionCount, message }` |
| `auctionClosed` | Server→Client | `{ winner, finalAmount, message }` |
| `chatMessage` | Server→Client | `{ userAlias, message, type, createdAt }` |
| `roomUpdate` | Server→Client | `{ viewerCount, event }` |

## Health Check
`GET /health` → `{ status, uptime, timestamp }`
