import React, { useState } from 'react';
import { Calculator, DollarSign, Calendar, Percent } from 'lucide-react';

export default function EMICalculator({ price }) {
  const [downPayment, setDownPayment] = useState(Math.round(price * 0.2));
  const [tenure, setTenure] = useState(12);
  const [interestRate, setInterestRate] = useState(9.9);

  const loanAmount = price - downPayment;
  const monthlyRate = interestRate / 12 / 100;
  const emi = loanAmount * monthlyRate * Math.pow(1 + monthlyRate, tenure) / (Math.pow(1 + monthlyRate, tenure) - 1);
  const totalPayment = emi * tenure;
  const totalInterest = totalPayment - loanAmount;

  const tenureOptions = [3, 6, 9, 12, 18, 24, 36];

  return (
    <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-800 dark:to-slate-700 p-6 rounded-xl">
      <div className="flex items-center gap-2 mb-4">
        <Calculator className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        <h3 className="font-semibold text-lg dark:text-white">EMI Calculator</h3>
      </div>
      
      <div className="space-y-4">
        {/* Down Payment */}
        <div>
          <label className="block text-sm font-medium mb-2 dark:text-slate-300">
            Down Payment: ₹{downPayment.toLocaleString('en-IN')}
          </label>
          <input
            type="range"
            min={0}
            max={price}
            step={100}
            value={downPayment}
            onChange={(e) => setDownPayment(parseInt(e.target.value))}
            className="w-full h-2 bg-blue-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
          <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mt-1">
            <span>₹0</span>
            <span>₹{price.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* Tenure */}
        <div>
          <label className="block text-sm font-medium mb-2 dark:text-slate-300">
            Tenure (Months)
          </label>
          <div className="flex flex-wrap gap-2">
            {tenureOptions.map(t => (
              <button
                key={t}
                onClick={() => setTenure(t)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                  tenure === t 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-white dark:bg-slate-600 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-500 hover:border-blue-400'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Interest Rate */}
        <div>
          <label className="block text-sm font-medium mb-2 dark:text-slate-300">
            Interest Rate: {interestRate}% APR
          </label>
          <input
            type="range"
            min={5}
            max={24}
            step={0.1}
            value={interestRate}
            onChange={(e) => setInterestRate(parseFloat(e.target.value))}
            className="w-full h-2 bg-blue-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
        </div>

        {/* Results */}
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 mt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-400 flex items-center gap-2">
              <DollarSign className="w-4 h-4" /> Monthly EMI
            </span>
            <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              ₹{Math.round(emi).toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600 dark:text-slate-400 flex items-center gap-2">
              <Calendar className="w-4 h-4" /> Loan Amount
            </span>
            <span className="font-semibold dark:text-white">₹{loanAmount.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600 dark:text-slate-400 flex items-center gap-2">
              <Percent className="w-4 h-4" /> Total Interest
            </span>
            <span className="font-semibold text-orange-600 dark:text-orange-400">₹{Math.round(totalInterest).toLocaleString('en-IN')}</span>
          </div>
          <div className="pt-2 border-t dark:border-slate-700 flex items-center justify-between">
            <span className="text-slate-700 dark:text-slate-300 font-medium">Total Payment</span>
            <span className="font-bold dark:text-white">₹{Math.round(totalPayment).toLocaleString('en-IN')}</span>
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
          * EMI calculation is for illustration purposes. Actual rates may vary.
        </p>
      </div>
    </div>
  );
}
