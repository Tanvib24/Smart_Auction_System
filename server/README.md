# Smart Auction Platform - Backend

## Setup Instructions

1. **Install Dependencies**
   ```bash
   cd server
   npm install
   ```

2. **Configure MongoDB**
   - Make sure MongoDB is installed and running locally
   - Or update MONGODB_URI in .env with your MongoDB connection string

3. **Start Server**
   ```bash
   npm run dev
   ```

4. **Test**
   - Open browser: http://localhost:5000
   - You should see: "Auction Platform API is running"

## Folder Structure
```
server/
├── config/          # Database configuration
├── models/          # MongoDB schemas (Step 2)
├── controllers/     # Business logic (Step 3)
├── routes/          # API routes (Step 3)
├── server.js        # Entry point
├── .env             # Environment variables
└── package.json
```
