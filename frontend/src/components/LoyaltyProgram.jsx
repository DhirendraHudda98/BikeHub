import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Award, Gift, Users, ChevronRight, Copy, Check, Star, TrendingUp } from 'lucide-react';
import { loyalty } from '../lib/api';

export function LoyaltyWidget() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loyalty.getMyPoints()
      .then(setData)
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="bg-gradient-to-br from-purple-600 to-indigo-600 rounded-xl p-6 text-white animate-pulse">
        <div className="h-6 bg-white/20 rounded w-1/2 mb-4" />
        <div className="h-12 bg-white/20 rounded w-1/3" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="bg-gradient-to-br from-purple-600 to-indigo-600 rounded-xl p-6 text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 opacity-10">
        <Award className="w-32 h-32" />
      </div>

      <div className="flex items-center gap-2 mb-4">
        <Star className="w-5 h-5" />
        <h3 className="font-semibold">Loyalty Points</h3>
      </div>

      <div className="mb-4">
        <span className="text-4xl font-bold">{data.currentPoints.toLocaleString()}</span>
        <span className="text-purple-200 ml-2">points</span>
      </div>

      <div className="bg-white/20 rounded-lg p-3 mb-4">
        <p className="text-sm text-purple-100">
          Worth <span className="font-bold text-white">₹{(data.dollarValue * 100)?.toLocaleString('en-IN')}</span> in discounts
        </p>
        <p className="text-xs text-purple-200 mt-1">
          {data.redemptionRate} points = ₹100 discount
        </p>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-purple-200">
          <TrendingUp className="w-4 h-4 inline mr-1" />
          Earn {data.pointsPerDollar} pts per ₹100 spent
        </span>
        <Link to="/dashboard" className="text-sm font-medium flex items-center gap-1 hover:underline">
          View History <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

export function ReferralWidget() {
  const [data, setData] = useState(null);
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loyalty.getReferralInfo()
      .then(setData)
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const copyLink = () => {
    if (data?.referralLink) {
      navigator.clipboard.writeText(data.referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl p-6 text-white animate-pulse">
        <div className="h-6 bg-white/20 rounded w-1/2 mb-4" />
        <div className="h-12 bg-white/20 rounded w-full" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl p-6 text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 opacity-10">
        <Gift className="w-32 h-32" />
      </div>

      <div className="flex items-center gap-2 mb-4">
        <Users className="w-5 h-5" />
        <h3 className="font-semibold">Refer & Earn</h3>
      </div>

      <p className="text-sm text-green-100 mb-4">
        Invite friends and earn <span className="font-bold text-white">{data.referralBonus} points</span> when they make their first purchase!
      </p>

      <div className="bg-white/20 rounded-lg p-3 mb-4">
        <p className="text-xs text-green-200 mb-2">Your referral code:</p>
        <div className="flex items-center justify-between">
          <span className="font-mono text-xl font-bold">{data.referralCode}</span>
          <button
            onClick={copyLink}
            className="bg-white text-green-600 px-3 py-1 rounded-lg text-sm font-medium flex items-center gap-1 hover:bg-green-50"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-green-200">
          {data.totalReferrals} friends referred
        </span>
        <span className="text-green-200">
          {data.rewardsEarned.toLocaleString()} pts earned
        </span>
      </div>
    </div>
  );
}

// Full Loyalty Dashboard Section
export default function LoyaltyDashboard() {
  const [pointsData, setPointsData] = useState(null);
  const [referralData, setReferralData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      loyalty.getMyPoints(),
      loyalty.getReferralInfo(),
    ])
      .then(([points, referral]) => {
        setPointsData(points);
        setReferralData(referral);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-48 bg-slate-200 dark:bg-slate-700 rounded-xl" />
        <div className="h-48 bg-slate-200 dark:bg-slate-700 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Points Overview */}
      {pointsData && (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold dark:text-white flex items-center gap-2">
              <Award className="w-6 h-6 text-purple-600" /> My Rewards
            </h2>
            <span className="text-3xl font-bold text-purple-600">
              {pointsData.currentPoints.toLocaleString()} pts
            </span>
          </div>

          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div className="bg-purple-50 dark:bg-purple-900/30 p-4 rounded-lg">
              <p className="text-sm text-purple-600 dark:text-purple-400">Available Value</p>
              <p className="text-2xl font-bold dark:text-white">₹{(pointsData.dollarValue * 100)?.toLocaleString('en-IN')}</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-700 p-4 rounded-lg">
              <p className="text-sm text-slate-600 dark:text-slate-400">Total Earned</p>
              <p className="text-2xl font-bold dark:text-white">{pointsData.totalEarned.toLocaleString()}</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-700 p-4 rounded-lg">
              <p className="text-sm text-slate-600 dark:text-slate-400">Earn Rate</p>
              <p className="text-2xl font-bold dark:text-white">{pointsData.pointsPerDollar}x</p>
            </div>
          </div>

          {/* Points History */}
          <h3 className="font-semibold mb-3 dark:text-white">Recent Activity</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {pointsData.history.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-2 border-b dark:border-slate-700 last:border-0">
                <div>
                  <p className="font-medium dark:text-white">{item.description}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className={`font-semibold ${
                  item.points > 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {item.points > 0 ? '+' : ''}{item.points}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Referral Section */}
      {referralData && (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold dark:text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-green-600" /> Referral Program
            </h2>
          </div>

          <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-lg mb-6">
            <p className="text-green-700 dark:text-green-300 mb-2">
              Earn <strong>{referralData.referralBonus} points</strong> for every friend who makes a purchase!
            </p>
            <div className="flex items-center gap-2 mt-3">
              <input
                type="text"
                value={referralData.referralLink}
                readOnly
                className="flex-1 p-2 border dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-sm dark:text-white"
              />
              <button
                onClick={() => navigator.clipboard.writeText(referralData.referralLink)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700"
              >
                Copy
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-slate-50 dark:bg-slate-700 p-4 rounded-lg">
              <p className="text-sm text-slate-600 dark:text-slate-400">Friends Referred</p>
              <p className="text-2xl font-bold dark:text-white">{referralData.totalReferrals}</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-700 p-4 rounded-lg">
              <p className="text-sm text-slate-600 dark:text-slate-400">Rewards Earned</p>
              <p className="text-2xl font-bold dark:text-white">{referralData.rewardsEarned.toLocaleString()} pts</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
