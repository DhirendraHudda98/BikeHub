import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, ChevronRight, Star, Bike } from 'lucide-react';
import { useRecentlyViewed } from '../context/RecentlyViewedContext';

export default function RecentlyViewedWidget() {
  const { recentlyViewed } = useRecentlyViewed();

  if (recentlyViewed.length === 0) return null;

  return (
    <section className="py-12 bg-slate-50 dark:bg-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold dark:text-white flex items-center gap-2">
            <Clock className="w-6 h-6" /> Recently Viewed
          </h2>
          <Link 
            to="/bikes" 
            className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {recentlyViewed.slice(0, 6).map((bike) => (
            <Link
              key={bike._id}
              to={`/bikes/${bike._id}`}
              className="bg-white dark:bg-slate-700 rounded-lg shadow-sm hover:shadow-lg transition-shadow overflow-hidden group"
            >
              {bike.image ? (
                <img 
                  src={bike.image} 
                  alt={bike.name}
                  className="w-full h-28 object-cover group-hover:scale-105 transition-transform"
                />
              ) : (
                <div className="w-full h-28 bg-slate-100 dark:bg-slate-600 flex items-center justify-center">
                  <Bike className="w-8 h-8 text-slate-300 dark:text-slate-500" />
                </div>
              )}
              <div className="p-3">
                <h3 className="font-medium text-sm truncate dark:text-white">{bike.name}</h3>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-blue-600 dark:text-blue-400 font-bold">₹{bike.price?.toLocaleString('en-IN')}</span>
                  <div className="flex items-center gap-1 text-xs">
                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                    <span className="dark:text-slate-300">{bike.rating}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// Sidebar version for detail pages
export function RecentlyViewedSidebar({ excludeId }) {
  const { recentlyViewed } = useRecentlyViewed();
  const filtered = recentlyViewed.filter(b => b._id !== excludeId).slice(0, 4);

  if (filtered.length === 0) return null;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm p-4">
      <h3 className="font-semibold mb-4 dark:text-white flex items-center gap-2">
        <Clock className="w-4 h-4" /> Recently Viewed
      </h3>
      <div className="space-y-3">
        {filtered.map((bike) => (
          <Link
            key={bike._id}
            to={`/bikes/${bike._id}`}
            className="flex gap-3 group"
          >
            {bike.image ? (
              <img 
                src={bike.image} 
                alt={bike.name}
                className="w-16 h-16 object-cover rounded"
              />
            ) : (
              <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded flex items-center justify-center">
                <Bike className="w-6 h-6 text-slate-300 dark:text-slate-500" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-sm truncate group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                {bike.name}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">{bike.brand}</p>
              <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                ₹{bike.price?.toLocaleString('en-IN')}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
