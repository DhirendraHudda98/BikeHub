import React, { useState, useEffect } from 'react';
import { Bell, BellRing, TrendingDown, X, Check } from 'lucide-react';
import { features } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function PriceDropAlert({ bike, onClose }) {
  const { user, isAuthenticated } = useAuth();
  const [email, setEmail] = useState(user?.email || '');
  const [targetPrice, setTargetPrice] = useState('');
  const [alertType, setAlertType] = useState('any_drop');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    checkSubscriptionStatus();
  }, [bike._id, email]);

  const checkSubscriptionStatus = async () => {
    if (!email || !bike._id) return;
    setCheckingStatus(true);
    try {
      const result = await features.checkPriceAlert(bike._id, email);
      setIsSubscribed(result.subscribed);
    } catch (err) {
      // Ignore errors during status check
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setIsLoading(true);

    try {
      const data = {
        email,
        bikeId: bike._id,
        alertType,
      };

      if (alertType === 'target_price' && targetPrice) {
        data.targetPrice = parseInt(targetPrice);
      }

      await features.subscribePriceAlert(data);
      setSuccess(true);
      setIsSubscribed(true);
      
      setTimeout(() => {
        if (onClose) onClose();
      }, 2000);
    } catch (err) {
      setError(err.message || 'Failed to set price alert');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnsubscribe = async () => {
    setIsLoading(true);
    try {
      const alerts = await features.getMyPriceAlerts();
      const alert = alerts.find(a => a.bike?._id === bike._id || a.bike === bike._id);
      if (alert) {
        await features.deletePriceAlert(alert._id);
        setIsSubscribed(false);
        setSuccess(false);
      }
    } catch (err) {
      setError(err.message || 'Failed to remove alert');
    } finally {
      setIsLoading(false);
    }
  };

  if (checkingStatus) {
    return (
      <div className="p-6 text-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 bg-slate-200 rounded-full mb-4" />
          <div className="h-4 w-32 bg-slate-200 rounded" />
        </div>
      </div>
    );
  }

  if (isSubscribed && !success) {
    return (
      <div className="p-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <BellRing className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-800 mb-2">Price Alert Active!</h3>
          <p className="text-slate-600 text-sm mb-4">
            You'll be notified when the price of <strong>{bike.name}</strong> drops.
          </p>
          <button
            onClick={handleUnsubscribe}
            disabled={isLoading}
            className="text-red-600 hover:text-red-700 text-sm font-medium"
          >
            {isLoading ? 'Removing...' : 'Remove Alert'}
          </button>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="p-6 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="text-lg font-semibold text-green-800 mb-2">Alert Set!</h3>
        <p className="text-slate-600 text-sm">
          We'll email you when the price drops.
        </p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <TrendingDown className="w-8 h-8 text-blue-600" />
        </div>
        <h3 className="text-lg font-semibold text-slate-800 mb-1">Price Drop Alert</h3>
        <p className="text-slate-600 text-sm">
          Get notified when <strong>{bike.name}</strong> goes on sale.
        </p>
        <p className="text-blue-600 font-semibold mt-2">
          Current Price: ₹{bike.price?.toLocaleString('en-IN')}
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {!isAuthenticated && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="your@email.com"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Notify me when:
          </label>
          <div className="space-y-2">
            <label className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
              <input
                type="radio"
                name="alertType"
                value="any_drop"
                checked={alertType === 'any_drop'}
                onChange={(e) => setAlertType(e.target.value)}
                className="w-4 h-4 text-blue-600"
              />
              <div>
                <p className="font-medium text-slate-800">Any Price Drop</p>
                <p className="text-xs text-slate-500">Notify me whenever the price decreases</p>
              </div>
            </label>
            
            <label className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
              <input
                type="radio"
                name="alertType"
                value="percentage"
                checked={alertType === 'percentage'}
                onChange={(e) => setAlertType(e.target.value)}
                className="w-4 h-4 text-blue-600"
              />
              <div>
                <p className="font-medium text-slate-800">10% or More Off</p>
                <p className="text-xs text-slate-500">Only notify for significant discounts</p>
              </div>
            </label>
            
            <label className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
              <input
                type="radio"
                name="alertType"
                value="target_price"
                checked={alertType === 'target_price'}
                onChange={(e) => setAlertType(e.target.value)}
                className="w-4 h-4 text-blue-600"
              />
              <div className="flex-1">
                <p className="font-medium text-slate-800">Target Price</p>
                <p className="text-xs text-slate-500">Notify when price drops below my target</p>
              </div>
            </label>
          </div>
        </div>

        {alertType === 'target_price' && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Target Price (₹)
            </label>
            <input
              type="number"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              placeholder={`Max: ${bike.price?.toLocaleString('en-IN')}`}
              max={bike.price}
              min={1}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white py-3 rounded-lg font-semibold transition-colors"
        >
          <Bell className="w-5 h-5" />
          {isLoading ? 'Setting Alert...' : 'Set Price Alert'}
        </button>
      </form>

      <p className="text-xs text-slate-500 text-center mt-4">
        You can unsubscribe anytime. We'll only email you about price changes for this product.
      </p>
    </div>
  );
}
