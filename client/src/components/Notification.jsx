import { useEffect } from 'react';

const Notification = ({ message, type = 'info', onClose, duration = 5000 }) => {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const styles = {
    success: 'bg-green-100 border-green-400 text-green-800',
    error: 'bg-red-100 border-red-400 text-red-800',
    warning: 'bg-yellow-100 border-yellow-400 text-yellow-800',
    info: 'bg-blue-100 border-blue-400 text-blue-800'
  };

  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ'
  };

  return (
    <div className={`${styles[type]} border px-4 py-3 rounded mb-4 flex items-center justify-between animate-slide-down`}>
      <div className="flex items-center">
        <span className="mr-2 text-lg">{icons[type]}</span>
        <span>{message}</span>
      </div>
      <button
        onClick={onClose}
        className="ml-4 font-bold hover:opacity-70"
      >
        ×
      </button>
    </div>
  );
};

export default Notification;
