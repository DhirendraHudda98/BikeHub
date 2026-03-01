import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Zap, Percent, ChevronRight } from 'lucide-react';
import { features } from '../lib/api';

function CountdownTimer({ endDate }) {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  function calculateTimeLeft() {
    const difference = new Date(endDate) - new Date();
    
    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
    }

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
      expired: false,
    };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [endDate]);

  if (timeLeft.expired) {
    return <span className="text-red-500 font-semibold">Sale Ended</span>;
  }

  return (
    <div className="flex gap-2">
      {[
        { value: timeLeft.days, label: 'Days' },
        { value: timeLeft.hours, label: 'Hrs' },
        { value: timeLeft.minutes, label: 'Min' },
        { value: timeLeft.seconds, label: 'Sec' },
      ].map((item, idx) => (
        <div key={idx} className="text-center">
          <div className="bg-red-600 text-white px-2 py-1 rounded font-bold min-w-[40px]">
            {String(item.value).padStart(2, '0')}
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function FlashSaleBanner() {
  const [sales, setSales] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    features.getFlashSales()
      .then(data => setSales(data))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    if (sales.length > 1) {
      const interval = setInterval(() => {
        setCurrentIndex(prev => (prev + 1) % sales.length);
      }, 10000);
      return () => clearInterval(interval);
    }
  }, [sales.length]);

  if (isLoading || sales.length === 0) return null;

  const sale = sales[currentIndex];

  return (
    <div className="bg-gradient-to-r from-red-600 via-orange-500 to-red-600 text-white py-3 px-4 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,...')] opacity-10" />
      
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 relative">
        <div className="flex items-center gap-3">
          <Zap className="w-6 h-6 animate-pulse" />
          <div>
            <span className="font-bold text-lg">{sale.name}</span>
            <span className="ml-2 text-red-100">{sale.description}</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span className="text-sm">Ends in:</span>
            <CountdownTimer endDate={sale.endDate} />
          </div>

          <Link
            to="/bikes"
            className="bg-white text-red-600 px-4 py-1 rounded-full font-semibold hover:bg-red-50 flex items-center gap-1"
          >
            Shop Now <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Sale indicators */}
      {sales.length > 1 && (
        <div className="flex justify-center gap-1 mt-2">
          {sales.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`w-2 h-2 rounded-full transition-all ${
                idx === currentIndex ? 'bg-white w-4' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Flash Sale Card for product display
export function FlashSaleCard({ bike, salePrice, originalPrice, discountPercent, quantity, soldCount }) {
  const stockLeft = quantity - soldCount;
  const stockPercent = (stockLeft / quantity) * 100;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg overflow-hidden border-2 border-red-500 relative">
      {/* Sale badge */}
      <div className="absolute top-2 left-2 z-10 bg-red-500 text-white px-2 py-1 rounded-full text-sm font-bold flex items-center gap-1">
        <Percent className="w-3 h-3" /> {discountPercent}% OFF
      </div>

      <Link to={`/bikes/${bike._id}`}>
        <img 
          src={bike.image} 
          alt={bike.name}
          className="w-full h-48 object-cover"
        />
      </Link>

      <div className="p-4">
        <h3 className="font-semibold text-lg dark:text-white mb-2">{bike.name}</h3>
        
        <div className="flex items-center gap-2 mb-3">
          <span className="text-2xl font-bold text-red-600">₹{salePrice?.toLocaleString('en-IN')}</span>
          <span className="text-slate-400 line-through">₹{originalPrice?.toLocaleString('en-IN')}</span>
        </div>

        {/* Stock progress bar */}
        <div className="mb-3">
          <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span>{soldCount} sold</span>
            <span>{stockLeft} left</span>
          </div>
          <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-red-500 to-orange-500 transition-all"
              style={{ width: `${100 - stockPercent}%` }}
            />
          </div>
        </div>

        <Link
          to={`/bikes/${bike._id}`}
          className="block w-full py-2 bg-red-600 text-white text-center rounded-lg font-semibold hover:bg-red-700 transition-colors"
        >
          Grab Now!
        </Link>
      </div>
    </div>
  );
}
