import React from 'react';
import GiftCardPurchase, { GiftCardBalanceChecker } from '../components/GiftCard';

export default function GiftCardPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <GiftCardPurchase />
        </div>
        <div>
          <GiftCardBalanceChecker />
          
          <div className="mt-6 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-xl p-6">
            <h3 className="font-semibold mb-3 dark:text-white">Gift Card Benefits</h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span> Never expires
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span> Valid on all products
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span> Instant email delivery
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span> Personalized message
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span> Stackable with coupons
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
