import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, X, TrendingUp, Search, Trash2 } from 'lucide-react';

const POPULAR_SEARCHES = ['Sports', 'Cruiser', 'Adventure', 'Kawasaki', 'Royal Enfield', 'Bajaj'];

export default function RecentSearches({ onSearchClick, showPopular = true, maxItems = 5, compact = false }) {
  const navigate = useNavigate();
  const [recentSearches, setRecentSearches] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('searchHistory');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  const handleSearchClick = (query) => {
    if (onSearchClick) {
      onSearchClick(query);
    } else {
      navigate(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  const removeFromHistory = (e, item) => {
    e.stopPropagation();
    const newHistory = recentSearches.filter(h => h !== item);
    setRecentSearches(newHistory);
    localStorage.setItem('searchHistory', JSON.stringify(newHistory));
  };

  const clearAllHistory = () => {
    setRecentSearches([]);
    localStorage.removeItem('searchHistory');
  };

  const addToHistory = (query) => {
    const newHistory = [query, ...recentSearches.filter(h => h.toLowerCase() !== query.toLowerCase())].slice(0, 10);
    setRecentSearches(newHistory);
    localStorage.setItem('searchHistory', JSON.stringify(newHistory));
  };

  // Export function for other components to use
  RecentSearches.addToHistory = addToHistory;

  if (compact) {
    return (
      <div className="space-y-2">
        {recentSearches.length > 0 && (
          <>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Recent
              </span>
            </div>
            <div className="flex flex-wrap gap-1">
              {recentSearches.slice(0, maxItems).map((query, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSearchClick(query)}
                  className="px-2 py-1 text-xs bg-slate-100 dark:bg-slate-700 rounded hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                >
                  {query}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Recent Searches */}
      {recentSearches.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
              <Clock className="w-5 h-5 text-slate-400" />
              Recent Searches
            </h3>
            <button
              onClick={clearAllHistory}
              className="flex items-center gap-1 text-sm text-red-500 hover:text-red-600 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Clear All
            </button>
          </div>
          <div className="space-y-2">
            {recentSearches.slice(0, maxItems).map((query, idx) => (
              <div
                key={idx}
                onClick={() => handleSearchClick(query)}
                className="flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <Search className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-700 dark:text-slate-200">{query}</span>
                </div>
                <button
                  onClick={(e) => removeFromHistory(e, query)}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-200 dark:hover:bg-slate-600 rounded transition-all"
                >
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Popular Searches */}
      {showPopular && (
        <div>
          <h3 className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200 mb-3">
            <TrendingUp className="w-5 h-5 text-orange-500" />
            Trending Searches
          </h3>
          <div className="flex flex-wrap gap-2">
            {POPULAR_SEARCHES.map((query, idx) => (
              <button
                key={idx}
                onClick={() => handleSearchClick(query)}
                className="px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 text-blue-600 dark:text-blue-400 rounded-full hover:from-blue-100 hover:to-indigo-100 dark:hover:from-blue-900/30 dark:hover:to-indigo-900/30 transition-colors text-sm font-medium"
              >
                {query}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {recentSearches.length === 0 && !showPopular && (
        <div className="text-center py-8 text-slate-500">
          <Clock className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          <p>No recent searches</p>
          <p className="text-sm mt-1">Your search history will appear here</p>
        </div>
      )}
    </div>
  );
}

// Helper hook for managing search history
export function useSearchHistory() {
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('searchHistory');
    return saved ? JSON.parse(saved) : [];
  });

  const addToHistory = (query) => {
    if (!query.trim()) return;
    const newHistory = [query.trim(), ...history.filter(h => h.toLowerCase() !== query.toLowerCase())].slice(0, 10);
    setHistory(newHistory);
    localStorage.setItem('searchHistory', JSON.stringify(newHistory));
  };

  const removeFromHistory = (query) => {
    const newHistory = history.filter(h => h !== query);
    setHistory(newHistory);
    localStorage.setItem('searchHistory', JSON.stringify(newHistory));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('searchHistory');
  };

  return { history, addToHistory, removeFromHistory, clearHistory };
}
