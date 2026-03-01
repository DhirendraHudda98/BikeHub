import React, { useState } from 'react';
import { Bell, Mail, Check, Loader } from 'lucide-react';
import { features } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function StockNotification({ bikeId, bikeName }) {
  const { user, isAuthenticated } = useAuth();
  const [email, setEmail] = useState(user?.email || '');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    try {
      await features.subscribeStockNotify(email, bikeId);
      setIsSubscribed(true);
      setMessage('You\'ll be notified when this bike is back in stock!');
    } catch (err) {
      setMessage(err.message || 'Failed to subscribe');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubscribed) {
    return (
      <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg p-4">
        <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
          <Check className="w-5 h-5" />
          <span className="font-medium">{message}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-3">
        <Bell className="w-5 h-5 text-orange-500" />
        <h4 className="font-semibold text-orange-800 dark:text-orange-300">
          Out of Stock - Get Notified
        </h4>
      </div>

      <p className="text-sm text-orange-700 dark:text-orange-400 mb-3">
        Enter your email to be notified when "{bikeName}" is back in stock.
      </p>

      <form onSubmit={handleSubscribe} className="flex gap-2">
        <div className="relative flex-1">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email"
            className="w-full pl-9 pr-3 py-2 border dark:border-slate-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 dark:bg-slate-700 dark:text-white"
            required
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="bg-orange-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-orange-600 disabled:opacity-50 flex items-center gap-2"
        >
          {isLoading ? (
            <Loader className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Bell className="w-4 h-4" /> Notify Me
            </>
          )}
        </button>
      </form>

      {message && !isSubscribed && (
        <p className="text-sm text-red-600 dark:text-red-400 mt-2">{message}</p>
      )}
    </div>
  );
}
