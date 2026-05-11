import { useState, useEffect } from 'react';
import api from '../api/axios';

const WalletWidget = ({ refreshTrigger }) => {
  const [wallet, setWallet] = useState(null);
  const [depositing, setDepositing] = useState(false);
  const [amount, setAmount] = useState('');
  const [showDeposit, setShowDeposit] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchWallet();
  }, [refreshTrigger]);

  const fetchWallet = async () => {
    try {
      const res = await api.get('/wallet');
      setWallet(res.data.data);
    } catch (err) {
      console.error('Failed to load wallet');
    }
  };

  const handleDeposit = async (e) => {
    e.preventDefault();
    setDepositing(true);
    try {
      const res = await api.post('/wallet/deposit', { amount: parseFloat(amount) });
      setWallet(res.data.data);
      setMessage({ text: res.data.message, type: 'success' });
      setAmount('');
      setShowDeposit(false);
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Deposit failed', type: 'error' });
    } finally {
      setDepositing(false);
    }
  };

  if (!wallet) return null;

  return (
    <div className="bg-white rounded-lg shadow-md p-5 mb-6">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-bold text-gray-800 flex items-center gap-2">
          💰 My Wallet
        </h3>
        <button
          onClick={() => setShowDeposit(!showDeposit)}
          className="text-sm text-blue-600 hover:underline"
        >
          + Add Funds
        </button>
      </div>

      {message && (
        <div className={`text-sm px-3 py-2 rounded mb-3 ${
          message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="bg-blue-50 p-3 rounded-lg">
          <p className="text-xs text-gray-500 mb-1">Total Balance</p>
          <p className="font-bold text-blue-600">${wallet.balance.toFixed(2)}</p>
        </div>
        <div className="bg-orange-50 p-3 rounded-lg">
          <p className="text-xs text-gray-500 mb-1">Locked</p>
          <p className="font-bold text-orange-500">${wallet.lockedAmount.toFixed(2)}</p>
        </div>
        <div className="bg-green-50 p-3 rounded-lg">
          <p className="text-xs text-gray-500 mb-1">Available</p>
          <p className="font-bold text-green-600">${wallet.availableBalance.toFixed(2)}</p>
        </div>
      </div>

      {showDeposit && (
        <form onSubmit={handleDeposit} className="mt-4 flex gap-2">
          <input
            type="number"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            required
            min="1"
            step="0.01"
            placeholder="Amount ($)"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={depositing}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 disabled:bg-gray-400"
          >
            {depositing ? '...' : 'Deposit'}
          </button>
        </form>
      )}

      <p className="text-xs text-gray-400 mt-3">
        Locked funds are held while your bid is the highest. Refunded if outbid.
      </p>
    </div>
  );
};

export default WalletWidget;
