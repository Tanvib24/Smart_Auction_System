# Smart Auction Platform - Frontend

## Setup Instructions

1. **Install Dependencies**
   ```bash
   cd client
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```

3. **Access Application**
   - Open browser: http://localhost:3000

## Project Structure
```
client/
├── src/
│   ├── api/              # API configuration
│   ├── components/       # Reusable components
│   ├── pages/            # Page components
│   ├── App.jsx           # Main app component
│   ├── main.jsx          # Entry point
│   └── index.css         # Global styles
├── index.html
├── vite.config.js        # Vite configuration
├── tailwind.config.js    # Tailwind CSS config
└── package.json
```

## Available Routes
- `/` - Home page (auction list)
- `/create` - Create new auction
- `/auction/:id` - Auction details

## Tech Stack
- React 18
- Vite (build tool)
- Tailwind CSS (styling)
- React Router (routing)
- Axios (HTTP client)
