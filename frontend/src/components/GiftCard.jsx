import React, { useState } from 'react';
import { Gift, CreditCard, Check, Loader, Mail, User, MessageSquare } from 'lucide-react';
import { giftCards } from '../lib/api';

export default function GiftCardPurchase() {
  const [amount, setAmount] = useState(5000);
  const [customAmount, setCustomAmount] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [senderName, setSenderName] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [purchasedCard, setPurchasedCard] = useState(null);
  const [error, setError] = useState('');

  const presetAmounts = [1000, 2500, 5000, 10000, 25000];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    const finalAmount = customAmount ? parseInt(customAmount) : amount;
    
    if (finalAmount < 1000) {
      setError('Minimum gift card amount is ₹1,000');
      setIsSubmitting(false);
      return;
    }

    try {
      const result = await giftCards.purchase({
        amount: finalAmount,
        recipientEmail,
        recipientName,
        senderName,
        message,
      });
      setPurchasedCard(result.giftCard);
    } catch (err) {
      setError(err.message || 'Failed to purchase gift card');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (purchasedCard) {
    return (
      <div className="max-w-md mx-auto text-center py-12">
        <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-6">
          <Check className="w-10 h-10 text-green-600 dark:text-green-400" />
        </div>
        <h2 className="text-2xl font-bold mb-4 dark:text-white">Gift Card Purchased!</h2>
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl p-6 mb-6">
          <Gift className="w-8 h-8 mx-auto mb-2" />
          <p className="text-sm opacity-80 mb-2">Gift Card Code</p>
          <p className="text-2xl font-mono font-bold">{purchasedCard.code}</p>
          <p className="text-3xl font-bold mt-4">₹{purchasedCard.amount?.toLocaleString('en-IN')}</p>
        </div>
        {recipientEmail && (
          <p className="text-slate-600 dark:text-slate-400">
            An email with the gift card has been sent to {recipientEmail}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <Gift className="w-12 h-12 mx-auto text-blue-600 dark:text-blue-400 mb-4" />
        <h2 className="text-3xl font-bold dark:text-white mb-2">Gift Cards</h2>
        <p className="text-slate-600 dark:text-slate-400">
          Give the gift of cycling. Valid on any bike or accessory.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {/* Amount Selection */}
          <div>
            <label className="block text-sm font-medium mb-3 dark:text-white">
              Select Amount
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {presetAmounts.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => { setAmount(amt); setCustomAmount(''); }}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                    amount === amt && !customAmount
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600'
                  }`}
                >
                  ₹{amt?.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">₹</span>
              <input
                type="number"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder="Custom amount (min ₹1,000)"
                className="w-full pl-8 pr-4 py-3 border dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                min="1000"
              />
            </div>
          </div>

          {/* Recipient Info */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2 dark:text-white">
                <User className="w-4 h-4 inline mr-1" /> Recipient Name
              </label>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="John Doe"
                className="w-full p-3 border dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 dark:text-white">
                <Mail className="w-4 h-4 inline mr-1" /> Recipient Email
              </label>
              <input
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="john@example.com"
                className="w-full p-3 border dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 dark:text-white">
              Your Name
            </label>
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="From..."
              className="w-full p-3 border dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 dark:text-white">
              <MessageSquare className="w-4 h-4 inline mr-1" /> Personal Message (Optional)
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Add a personal message..."
              className="w-full p-3 border dark:border-slate-600 rounded-lg h-24 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
              maxLength={500}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader className="w-5 h-5 animate-spin" /> Processing...
              </>
            ) : (
              <>
                <CreditCard className="w-5 h-5" /> 
                Purchase ₹{(customAmount || amount)?.toLocaleString('en-IN')} Gift Card
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

// Gift Card Balance Checker
export function GiftCardBalanceChecker() {
  const [code, setCode] = useState('');
  const [balance, setBalance] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState('');

  const checkBalance = async (e) => {
    e.preventDefault();
    setIsChecking(true);
    setError('');
    setBalance(null);

    try {
      const result = await giftCards.checkBalance(code);
      setBalance(result);
    } catch (err) {
      setError(err.message || 'Invalid gift card code');
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
      <h3 className="font-semibold text-lg mb-4 dark:text-white">Check Gift Card Balance</h3>
      
      <form onSubmit={checkBalance} className="space-y-4">
        <div>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Enter gift card code"
            className="w-full p-3 border dark:border-slate-600 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
            required
          />
        </div>
        <button
          type="submit"
          disabled={isChecking}
          className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          {isChecking ? 'Checking...' : 'Check Balance'}
        </button>
      </form>

      {error && (
        <div className="mt-4 p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg">
          {error}
        </div>
      )}

      {balance && (
        <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/30 rounded-lg text-center">
          <p className="text-sm text-green-600 dark:text-green-400 mb-1">Available Balance</p>
          <p className="text-3xl font-bold text-green-700 dark:text-green-300">₹{balance.balance?.toLocaleString('en-IN')}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Expires: {new Date(balance.expiresAt).toLocaleDateString()}
          </p>
        </div>
      )}
    </div>
  );
}
