import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Search as SearchIcon, Star, Bike, Clock, X, TrendingUp } from 'lucide-react';
import { bikes as bikesAPI } from '../lib/api';

const POPULAR_SEARCHES = ['Sports', 'Cruiser', 'Adventure', 'Kawasaki', 'Royal Enfield'];

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchHistory, setSearchHistory] = useState(() => {
    const saved = localStorage.getItem('searchHistory');
    return saved ? JSON.parse(saved) : [];
  });
  const inputRef = useRef(null);
  const suggestionRef = useRef(null);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (suggestionRef.current && !suggestionRef.current.contains(e.target) && !inputRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      setQuery(q);
      doSearch(q);
    }
  }, [searchParams]);

  // Autocomplete suggestions
  useEffect(() => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const data = await bikesAPI.getAll({ search: query });
        const bikes = Array.isArray(data) ? data : [];
        // Extract unique suggestions from bike names, brands, categories
        const suggestionSet = new Set();
        bikes.forEach(bike => {
          if (bike.name.toLowerCase().includes(query.toLowerCase())) suggestionSet.add(bike.name);
          if (bike.brand?.toLowerCase().includes(query.toLowerCase())) suggestionSet.add(bike.brand);
          if (bike.category?.toLowerCase().includes(query.toLowerCase())) suggestionSet.add(bike.category);
        });
        setSuggestions(Array.from(suggestionSet).slice(0, 5));
      } catch {
        setSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const doSearch = async (q) => {
    if (!q.trim()) return;
    setIsLoading(true);
    setShowSuggestions(false);
    try {
      const data = await bikesAPI.getAll({ search: q });
      setResults(Array.isArray(data) ? data : []);
      // Save to history
      const newHistory = [q, ...searchHistory.filter(h => h.toLowerCase() !== q.toLowerCase())].slice(0, 10);
      setSearchHistory(newHistory);
      localStorage.setItem('searchHistory', JSON.stringify(newHistory));
    } catch { setResults([]); }
    finally { setIsLoading(false); }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) setSearchParams({ q: query.trim() });
  };

  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion);
    setSearchParams({ q: suggestion });
    setShowSuggestions(false);
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('searchHistory');
  };

  const removeFromHistory = (item) => {
    const newHistory = searchHistory.filter(h => h !== item);
    setSearchHistory(newHistory);
    localStorage.setItem('searchHistory', JSON.stringify(newHistory));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold mb-8">Search Bikes</h1>

      <form onSubmit={handleSubmit} className="relative mb-8">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <input
              ref={inputRef}
              type="text" 
              value={query} 
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setShowSuggestions(true)}
              placeholder="Search by name, brand, category..."
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500 text-lg"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
          <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center gap-2">
            <SearchIcon className="w-5 h-5" /> Search
          </button>
        </div>

        {/* Suggestions Dropdown */}
        {showSuggestions && (query.length >= 2 || searchHistory.length > 0) && (
          <div 
            ref={suggestionRef}
            className="absolute z-50 top-full left-0 right-20 mt-1 bg-white rounded-lg shadow-lg border border-slate-200 overflow-hidden"
          >
            {/* Autocomplete Suggestions */}
            {suggestions.length > 0 && (
              <div className="p-2">
                <p className="text-xs text-slate-400 px-3 py-1">Suggestions</p>
                {suggestions.map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full flex items-center gap-3 px-3 py-2 hover:bg-slate-50 rounded text-left"
                  >
                    <SearchIcon className="w-4 h-4 text-slate-400" />
                    <span>{suggestion}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Search History */}
            {searchHistory.length > 0 && query.length < 2 && (
              <div className="p-2 border-t">
                <div className="flex items-center justify-between px-3 py-1">
                  <p className="text-xs text-slate-400">Recent Searches</p>
                  <button onClick={clearHistory} className="text-xs text-blue-600 hover:underline">
                    Clear all
                  </button>
                </div>
                {searchHistory.slice(0, 5).map((item, idx) => (
                  <div key={idx} className="flex items-center group">
                    <button
                      onClick={() => handleSuggestionClick(item)}
                      className="flex-1 flex items-center gap-3 px-3 py-2 hover:bg-slate-50 rounded text-left"
                    >
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span>{item}</span>
                    </button>
                    <button
                      onClick={() => removeFromHistory(item)}
                      className="p-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Popular Searches */}
            {query.length < 2 && searchHistory.length === 0 && (
              <div className="p-2">
                <p className="text-xs text-slate-400 px-3 py-1 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> Popular Searches
                </p>
                {POPULAR_SEARCHES.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSuggestionClick(item)}
                    className="w-full flex items-center gap-3 px-3 py-2 hover:bg-slate-50 rounded text-left"
                  >
                    <TrendingUp className="w-4 h-4 text-slate-400" />
                    <span>{item}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </form>

      {isLoading ? (
        <div className="text-center py-12">Searching...</div>
      ) : searchParams.get('q') && results.length === 0 ? (
        <div className="text-center py-12">
          <Bike className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          <p className="text-xl text-slate-600">No bikes found for &ldquo;{searchParams.get('q')}&rdquo;</p>
        </div>
      ) : results.length > 0 ? (
        <>
          <p className="text-slate-600 mb-4">{results.length} results for &ldquo;{searchParams.get('q')}&rdquo;</p>
          <div className="grid md:grid-cols-3 gap-6">
            {results.map(bike => (
              <Link key={bike._id} to={`/bikes/${bike._id}`}>
                <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow overflow-hidden">
                  {bike.image ? (
                    <img 
                      src={bike.image} 
                      alt={bike.name} 
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                  ) : null}
                  <div className={`w-full h-48 bg-slate-100 flex items-center justify-center ${bike.image ? 'hidden' : ''}`}>
                    <Bike className="w-12 h-12 text-slate-300" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-lg mb-1">{bike.name}</h3>
                    <p className="text-slate-500 text-sm mb-2">{bike.brand}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-blue-600">₹{bike.price?.toLocaleString('en-IN')}</span>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        <span className="text-sm">{bike.rating}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </>
      ) : (
        !searchParams.get('q') && (
          <div className="text-center py-12 text-slate-500">
            <SearchIcon className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p>Type something to search for bikes</p>
          </div>
        )
      )}
    </div>
  );
}
