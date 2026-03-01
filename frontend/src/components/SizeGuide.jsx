import React, { useState } from 'react';
import { Ruler, User, Check, ChevronRight } from 'lucide-react';

const sizeData = {
  Sports: [
    { size: 'Low (750-780mm)', heightMin: 155, heightMax: 165, inseamMin: 70, inseamMax: 76 },
    { size: 'Medium (780-810mm)', heightMin: 165, heightMax: 175, inseamMin: 76, inseamMax: 82 },
    { size: 'Standard (810-830mm)', heightMin: 175, heightMax: 185, inseamMin: 82, inseamMax: 88 },
    { size: 'High (830-850mm)', heightMin: 185, heightMax: 195, inseamMin: 88, inseamMax: 94 },
  ],
  Cruiser: [
    { size: 'Low (680-710mm)', heightMin: 155, heightMax: 170, inseamMin: 68, inseamMax: 76 },
    { size: 'Standard (710-745mm)', heightMin: 170, heightMax: 180, inseamMin: 76, inseamMax: 82 },
    { size: 'Tall (745-780mm)', heightMin: 180, heightMax: 195, inseamMin: 82, inseamMax: 90 },
  ],
  Adventure: [
    { size: 'Low (820-850mm)', heightMin: 165, heightMax: 175, inseamMin: 78, inseamMax: 84 },
    { size: 'Standard (850-870mm)', heightMin: 175, heightMax: 185, inseamMin: 84, inseamMax: 90 },
    { size: 'Tall (870-900mm)', heightMin: 185, heightMax: 200, inseamMin: 90, inseamMax: 98 },
  ],
  Naked: [
    { size: 'Low (770-800mm)', heightMin: 160, heightMax: 170, inseamMin: 74, inseamMax: 80 },
    { size: 'Standard (800-820mm)', heightMin: 170, heightMax: 180, inseamMin: 80, inseamMax: 86 },
    { size: 'Tall (820-850mm)', heightMin: 180, heightMax: 195, inseamMin: 86, inseamMax: 94 },
  ],
  Commuter: [
    { size: 'Low (750-770mm)', heightMin: 155, heightMax: 165, inseamMin: 70, inseamMax: 76 },
    { size: 'Standard (770-790mm)', heightMin: 165, heightMax: 178, inseamMin: 76, inseamMax: 82 },
    { size: 'Tall (790-820mm)', heightMin: 178, heightMax: 190, inseamMin: 82, inseamMax: 88 },
  ],
};

export default function SizeGuide({ category = 'Sports', frameSize }) {
  const [height, setHeight] = useState(170);
  const [inseam, setInseam] = useState(78);
  const [unit, setUnit] = useState('cm');

  const sizes = sizeData[category] || sizeData.Sports;

  const convertToCm = (value, isInseam = false) => {
    if (unit === 'in') {
      return value * 2.54;
    }
    return value;
  };

  const heightCm = convertToCm(height);
  const inseamCm = convertToCm(inseam, true);

  const recommendedSize = sizes.find(s => 
    heightCm >= s.heightMin && heightCm <= s.heightMax &&
    inseamCm >= s.inseamMin && inseamCm <= s.inseamMax
  ) || sizes.find(s => heightCm >= s.heightMin && heightCm <= s.heightMax);

  return (
    <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-slate-800 dark:to-slate-700 p-6 rounded-xl">
      <div className="flex items-center gap-2 mb-4">
        <Ruler className="w-5 h-5 text-green-600 dark:text-green-400" />
        <h3 className="font-semibold text-lg dark:text-white">Size Guide</h3>
      </div>

      {/* Unit Toggle */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setUnit('cm')}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
            unit === 'cm' ? 'bg-green-600 text-white' : 'bg-white dark:bg-slate-600 dark:text-slate-200'
          }`}
        >
          Centimeters
        </button>
        <button
          onClick={() => setUnit('in')}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
            unit === 'in' ? 'bg-green-600 text-white' : 'bg-white dark:bg-slate-600 dark:text-slate-200'
          }`}
        >
          Inches
        </button>
      </div>

      <div className="space-y-4">
        {/* Height */}
        <div>
          <label className="block text-sm font-medium mb-2 dark:text-slate-300">
            <User className="w-4 h-4 inline mr-1" />
            Your Height: {height} {unit}
          </label>
          <input
            type="range"
            min={unit === 'cm' ? 140 : 55}
            max={unit === 'cm' ? 210 : 83}
            value={height}
            onChange={(e) => setHeight(parseInt(e.target.value))}
            className="w-full h-2 bg-green-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer accent-green-600"
          />
        </div>

        {/* Inseam */}
        <div>
          <label className="block text-sm font-medium mb-2 dark:text-slate-300">
            Inseam Length: {inseam} {unit}
          </label>
          <input
            type="range"
            min={unit === 'cm' ? 60 : 24}
            max={unit === 'cm' ? 100 : 40}
            value={inseam}
            onChange={(e) => setInseam(parseInt(e.target.value))}
            className="w-full h-2 bg-green-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer accent-green-600"
          />
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Measure from floor to crotch while standing straight
          </p>
        </div>

        {/* Recommendation */}
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 mt-4">
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Recommended Size:</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-green-600 dark:text-green-400">
              {recommendedSize?.size || 'M (17-18")'}
            </span>
            {frameSize && recommendedSize?.size.includes(frameSize) && (
              <span className="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm">
                <Check className="w-4 h-4" /> This bike fits you!
              </span>
            )}
          </div>
        </div>

        {/* Size Chart */}
        <details className="mt-4">
          <summary className="cursor-pointer text-sm font-medium text-green-600 dark:text-green-400 flex items-center gap-1">
            <ChevronRight className="w-4 h-4" /> View Full Size Chart
          </summary>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b dark:border-slate-600">
                  <th className="text-left py-2 dark:text-white">Size</th>
                  <th className="text-left py-2 dark:text-white">Height (cm)</th>
                  <th className="text-left py-2 dark:text-white">Inseam (cm)</th>
                </tr>
              </thead>
              <tbody>
                {sizes.map((s, idx) => (
                  <tr 
                    key={idx} 
                    className={`border-b dark:border-slate-700 ${
                      s.size === recommendedSize?.size ? 'bg-green-100 dark:bg-green-900/30' : ''
                    }`}
                  >
                    <td className="py-2 font-medium dark:text-white">{s.size}</td>
                    <td className="py-2 dark:text-slate-300">{s.heightMin}-{s.heightMax}</td>
                    <td className="py-2 dark:text-slate-300">{s.inseamMin}-{s.inseamMax}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </div>
  );
}
