import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold">🔨 Smart Auction</Link>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                {/* Role badge */}
                <span className={`text-xs px-2 py-1 rounded-full font-semibold ${
                  user.role === 'creator' ? 'bg-yellow-400 text-yellow-900' : 'bg-blue-400 text-white'
                }`}>
                  {user.role === 'creator' ? '🔨 Creator' : '🙋 Bidder'}
                </span>

                <span className="text-blue-200 text-sm">Hi, {user.name}</span>

                {/* Only creators see Create Auction */}
                {user.role === 'creator' && (
                  <Link
                    to="/create"
                    className="bg-white text-blue-600 px-4 py-2 rounded hover:bg-blue-50 transition text-sm font-semibold"
                  >
                    + Create Auction
                  </Link>
                )}

                {/* Bidders see their transactions */}
                {user.role === 'bidder' && (
                  <Link to="/transactions" className="hover:text-blue-200 transition text-sm">
                    My Wins
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="text-blue-200 hover:text-white text-sm transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-blue-200 transition text-sm">Login</Link>
                <Link
                  to="/register"
                  className="bg-white text-blue-600 px-4 py-2 rounded hover:bg-blue-50 transition text-sm font-semibold"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
