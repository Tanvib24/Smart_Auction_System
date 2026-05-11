<<<<<<< HEAD
# 🔨 Smart Auction Platform MVP

A full-stack real-time auction platform built with React, Node.js, Express, MongoDB, and Socket.IO.

## ✨ Features

- **Create Auctions** - List items with title, description, starting price, and end time
- **Browse Auctions** - View all active and closed auctions in a responsive grid
- **Real-time Bidding** - Place bids and see updates instantly via Socket.IO
- **Live Countdown** - Real-time countdown timers on all auctions
- **Auto-close** - Auctions automatically close when time expires
- **Bid Validation** - Prevents invalid bids (lower than current bid)
- **Notifications** - Get notified when someone outbids you
- **Filter Auctions** - Filter by all, active, or closed status
- **Responsive Design** - Works on desktop, tablet, and mobile

## 🛠️ Tech Stack

### Frontend
- React 18
- Vite (build tool)
- Tailwind CSS (styling)
- React Router (routing)
- Socket.IO Client (real-time)
- Axios (HTTP client)

### Backend
- Node.js
- Express
- MongoDB + Mongoose
- Socket.IO (real-time)
- CORS enabled

## 📦 Installation

### Prerequisites
- Node.js (v16+)
- MongoDB (running locally or connection string)

### Backend Setup

```bash
cd server
npm install
```

Create `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/auction-platform
```

Start server:
```bash
npm run dev
```

### Frontend Setup

```bash
cd client
npm install
```

Start development server:
```bash
npm run dev
```

Visit: `http://localhost:3000`

## 🚀 Usage

1. **Create an Auction**
   - Click "Create Auction" button
   - Fill in title, description, starting price, and end time
   - Submit to create

2. **Browse Auctions**
   - View all auctions on home page
   - Filter by status (all/active/closed)
   - Click any auction to view details

3. **Place Bids**
   - Open auction detail page
   - Enter your name (optional)
   - Enter bid amount (must be higher than current bid)
   - Submit bid

4. **Real-time Updates**
   - Open same auction in multiple browser tabs
   - Place bid in one tab
   - Watch other tabs update instantly!

## 📁 Project Structure

```
auction-platform/
├── server/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   └── auctionController.js  # Business logic
│   ├── models/
│   │   ├── Auction.js         # Auction schema
│   │   └── Bid.js             # Bid schema
│   ├── routes/
│   │   └── auctionRoutes.js   # API routes
│   ├── utils/
│   │   └── auctionHelper.js   # Helper functions
│   ├── server.js              # Entry point
│   └── package.json
│
└── client/
    ├── src/
    │   ├── api/
    │   │   ├── axios.js       # API client
    │   │   └── socket.js      # Socket.IO client
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── AuctionCard.jsx
    │   │   ├── LoadingSpinner.jsx
    │   │   ├── ErrorMessage.jsx
    │   │   └── Notification.jsx
    │   ├── pages/
    │   │   ├── HomePage.jsx
    │   │   ├── CreateAuctionPage.jsx
    │   │   └── AuctionDetailPage.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    └── package.json
```

## 🔌 API Endpoints

### Auctions
- `POST /api/auctions` - Create new auction
- `GET /api/auctions` - Get all auctions
- `GET /api/auctions/:id` - Get auction by ID

### Bids
- `POST /api/bids` - Place a bid
- `GET /api/auctions/:id/bids` - Get bid history

## 🔄 Real-time Events

### Socket.IO Events
- `joinAuction` - Join auction room
- `leaveAuction` - Leave auction room
- `newBid` - Broadcast new bid to all users in room

## 🎨 UI Features

- Gradient backgrounds
- Smooth animations
- Loading states
- Error handling
- Success notifications
- Responsive grid layout
- Live countdown timers
- Filter buttons
- Hover effects

## 🧪 Testing

1. Start both servers (backend + frontend)
2. Open `http://localhost:3000` in two browser windows
3. Create an auction in one window
4. Open the auction in both windows
5. Place a bid in one window
6. Watch the other window update in real-time!

## 🚀 Future Enhancements

- User authentication
- Image uploads
- Bid history timeline
- Email notifications
- Payment integration
- Search functionality
- Auction categories
- User profiles
- Watchlist feature

## 📝 License

MIT

## 👨‍💻 Author

Built as an MVP demonstration project
=======
# Smart_Auction_System
>>>>>>> f1ed115c1695f8cb8d4bb69a722fd23ea1bb4e62
