import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, Filter, ChevronDown, Bike, GitCompareArrows, Check, X, Heart, ShoppingCart, Eye } from 'lucide-react';
import { bikes as bikesAPI } from '../lib/api';
import { useCompare } from '../context/CompareContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import QuickViewModal from '../components/QuickViewModal';

export default function Bikes() {
  const [bikeList, setBikeList] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [maxPriceLimit, setMaxPriceLimit] = useState(10000);
  const [filters, setFilters] = useState({
    categories: [], brands: [], minPrice: '', maxPrice: '', sort: 'newest', inStock: false, minRating: 0, conditions: [],
  });

  const { addToCompare, isInCompare, compareList } = useCompare();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const [quickViewBike, setQuickViewBike] = useState(null);

  useEffect(() => {
    bikesAPI.getCategories().then(setCategories).catch(() => {});
    bikesAPI.getBrands().then(setBrands).catch(() => {});
    // Get max price from all bikes
    bikesAPI.getAll().then(data => {
      if (Array.isArray(data) && data.length > 0) {
        const max = Math.max(...data.map(b => b.price));
        setMaxPriceLimit(Math.ceil(max / 100) * 100);
        setPriceRange([0, Math.ceil(max / 100) * 100]);
      }
    });
  }, []);

  useEffect(() => {
    setIsLoading(true);
    const params = {};
    if (filters.categories.length === 1) params.category = filters.categories[0];
    if (filters.brands.length === 1) params.brand = filters.brands[0];
    if (filters.minPrice) params.minPrice = filters.minPrice;
    if (filters.maxPrice) params.maxPrice = filters.maxPrice;
    if (filters.sort) params.sort = filters.sort;
    if (filters.conditions.length === 1) params.condition = filters.conditions[0];

    bikesAPI.getAll(params)
      .then(data => {
        let filtered = Array.isArray(data) ? data : [];
        // Multi-select filter on client
        if (filters.categories.length > 1) {
          filtered = filtered.filter(b => filters.categories.includes(b.category));
        }
        if (filters.brands.length > 1) {
          filtered = filtered.filter(b => filters.brands.includes(b.brand));
        }
        if (filters.conditions.length > 1) {
          filtered = filtered.filter(b => filters.conditions.includes(b.condition || 'New'));
        }
        if (filters.inStock) {
          filtered = filtered.filter(b => b.inStock);
        }
        if (filters.minRating > 0) {
          filtered = filtered.filter(b => b.rating >= filters.minRating);
        }
        setBikeList(filtered);
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [filters]);

  const toggleArrayFilter = (key, value) => {
    setFilters(prev => {
      const arr = prev[key];
      if (arr.includes(value)) {
        return { ...prev, [key]: arr.filter(v => v !== value) };
      }
      return { ...prev, [key]: [...arr, value] };
    });
  };

  const handlePriceChange = (type, value) => {
    const numValue = parseInt(value) || 0;
    if (type === 'min') {
      setPriceRange([numValue, priceRange[1]]);
      setFilters(prev => ({ ...prev, minPrice: numValue > 0 ? numValue : '' }));
    } else {
      setPriceRange([priceRange[0], numValue]);
      setFilters(prev => ({ ...prev, maxPrice: numValue < maxPriceLimit ? numValue : '' }));
    }
  };

  const handleCompare = (e, bike) => {
    e.preventDefault();
    e.stopPropagation();
    addToCompare(bike);
  };

  const handleWishlist = (e, bike) => {
    e.preventDefault();
    e.stopPropagation();
    if (isInWishlist(bike._id)) {
      removeFromWishlist(bike._id);
    } else {
      addToWishlist(bike);
    }
  };

  const handleQuickAdd = async (e, bike) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated || !bike.inStock) return;
    await addToCart(bike._id, 1);
  };

  const clearAllFilters = () => {
    setFilters({ categories: [], brands: [], minPrice: '', maxPrice: '', sort: 'newest', inStock: false, minRating: 0, conditions: [] });
    setPriceRange([0, maxPriceLimit]);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold dark:text-white">Our Bikes</h1>
        {compareList.length > 0 && (
          <Link to="/compare" className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            <GitCompareArrows className="w-5 h-5" />
            Compare ({compareList.length})
          </Link>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <div className="lg:w-72 flex-shrink-0">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden w-full flex items-center justify-between p-4 bg-white dark:bg-slate-800 rounded-lg border dark:border-slate-700 mb-4"
          >
            <span className="flex items-center gap-2 font-semibold dark:text-white">
              <Filter className="w-5 h-5" /> Filters
            </span>
            <ChevronDown className={`w-5 h-5 dark:text-white transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>

          <div className={`space-y-6 ${!showFilters ? 'hidden lg:block' : ''} bg-white dark:bg-slate-800 p-6 rounded-lg shadow-sm dark:shadow-slate-700/30`}>
            {/* Categories - Multi-select */}
            <div>
              <h3 className="font-semibold mb-3 dark:text-white">Category</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {categories.map(cat => (
                  <label key={cat} className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 p-1 rounded">
                    <input
                      type="checkbox"
                      checked={filters.categories.includes(cat)}
                      onChange={() => toggleArrayFilter('categories', cat)}
                      className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm dark:text-slate-300">{cat}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Brands - Multi-select */}
            <div>
              <h3 className="font-semibold mb-3 dark:text-white">Brand</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {brands.map(b => (
                  <label key={b} className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 p-1 rounded">
                    <input
                      type="checkbox"
                      checked={filters.brands.includes(b)}
                      onChange={() => toggleArrayFilter('brands', b)}
                      className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm dark:text-slate-300">{b}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Condition Filter */}
            <div>
              <h3 className="font-semibold mb-3 dark:text-white">Condition</h3>
              <div className="space-y-2">
                {['New', 'Old', 'Modified'].map(cond => (
                  <label key={cond} className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 p-1 rounded">
                    <input
                      type="checkbox"
                      checked={filters.conditions.includes(cond)}
                      onChange={() => toggleArrayFilter('conditions', cond)}
                      className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm dark:text-slate-300 flex items-center gap-1.5">
                      {cond}
                      <span className={`inline-block w-2 h-2 rounded-full ${
                        cond === 'New' ? 'bg-green-500' : cond === 'Old' ? 'bg-orange-500' : 'bg-purple-500'
                      }`} />
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Range Slider */}
            <div>
              <h3 className="font-semibold mb-3 dark:text-white">Price Range</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={priceRange[0]}
                    onChange={(e) => handlePriceChange('min', e.target.value)}
                    className="w-24 p-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-700 dark:text-white"
                    placeholder="Min"
                  />
                  <span className="text-slate-400">-</span>
                  <input
                    type="number"
                    value={priceRange[1]}
                    onChange={(e) => handlePriceChange('max', e.target.value)}
                    className="w-24 p-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-700 dark:text-white"
                    placeholder="Max"
                  />
                </div>
                <input
                  type="range"
                  min="0"
                  max={maxPriceLimit}
                  value={priceRange[1]}
                  onChange={(e) => handlePriceChange('max', e.target.value)}
                  className="w-full h-2 bg-slate-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>₹0</span>
                  <span>₹{maxPriceLimit.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Rating Filter */}
            <div>
              <h3 className="font-semibold mb-3 dark:text-white">Minimum Rating</h3>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(rating => (
                  <button
                    key={rating}
                    onClick={() => setFilters(prev => ({ ...prev, minRating: prev.minRating === rating ? 0 : rating }))}
                    className={`p-2 rounded ${filters.minRating >= rating ? 'text-yellow-400' : 'text-slate-300'}`}
                  >
                    <Star className={`w-5 h-5 ${filters.minRating >= rating ? 'fill-yellow-400' : ''}`} />
                  </button>
                ))}
              </div>
            </div>

            {/* In Stock Only */}
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.inStock}
                  onChange={(e) => setFilters(prev => ({ ...prev, inStock: e.target.checked }))}
                  className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium dark:text-slate-300">In Stock Only</span>
              </label>
            </div>

            {/* Sort By */}
            <div>
              <h3 className="font-semibold mb-3 dark:text-white">Sort By</h3>
              <select
                value={filters.sort}
                onChange={(e) => setFilters(prev => ({ ...prev, sort: e.target.value }))}
                className="w-full p-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:border-blue-500 bg-white dark:bg-slate-700 dark:text-white"
              >
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="name">Name A-Z</option>
              </select>
            </div>

            <button
              onClick={clearAllFilters}
              className="w-full py-2 text-sm text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              Clear All Filters
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-slate-800 rounded-lg shadow-md overflow-hidden animate-pulse">
                  <div className="w-full h-48 bg-slate-200 dark:bg-slate-700" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
                    <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : bikeList.length === 0 ? (
            <div className="text-center py-16">
              <Bike className="w-16 h-16 mx-auto mb-4 text-slate-300 dark:text-slate-600" />
              <p className="text-xl text-slate-600 dark:text-slate-400">No bikes found</p>
            </div>
          ) : (
            <>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">{bikeList.length} bikes found</p>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bikeList.map(bike => (
                  <div key={bike._id} className="bg-white dark:bg-slate-800 rounded-lg shadow-md hover:shadow-xl dark:hover:shadow-slate-700/30 transition-shadow overflow-hidden h-full flex flex-col group relative">
                    {/* Quick action buttons */}
                    <div className="absolute top-2 right-2 z-10 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => handleWishlist(e, bike)}
                        className={`p-2 rounded-full bg-white dark:bg-slate-700 shadow-md ${isInWishlist(bike._id) ? 'text-red-500' : 'text-slate-400 hover:text-red-500'}`}
                        title="Add to Wishlist"
                      >
                        <Heart className={`w-5 h-5 ${isInWishlist(bike._id) ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        onClick={(e) => handleCompare(e, bike)}
                        disabled={isInCompare(bike._id) || compareList.length >= 4}
                        className={`p-2 rounded-full bg-white dark:bg-slate-700 shadow-md ${isInCompare(bike._id) ? 'text-blue-600' : 'text-slate-400 hover:text-blue-600'} disabled:opacity-50`}
                        title={isInCompare(bike._id) ? 'In Compare' : 'Add to Compare'}
                      >
                        <GitCompareArrows className="w-5 h-5" />
                      </button>
                      {isAuthenticated && bike.inStock && (
                        <button
                          onClick={(e) => handleQuickAdd(e, bike)}
                          className="p-2 rounded-full bg-white dark:bg-slate-700 shadow-md text-slate-400 hover:text-green-600"
                          title="Quick Add to Cart"
                        >
                          <ShoppingCart className="w-5 h-5" />
                        </button>
                      )}
                      <button
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setQuickViewBike(bike); }}
                        className="p-2 rounded-full bg-white dark:bg-slate-700 shadow-md text-slate-400 hover:text-purple-600"
                        title="Quick View"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Out of stock badge */}
                    {!bike.inStock && (
                      <div className="absolute top-2 left-2 z-10 bg-red-500 text-white text-xs px-2 py-1 rounded">
                        Out of Stock
                      </div>
                    )}

                    <Link to={`/bikes/${bike._id}`} className="flex-1 flex flex-col">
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
                      <div className={`w-full h-48 bg-slate-100 dark:bg-slate-700 flex items-center justify-center ${bike.image ? 'hidden' : ''}`}>
                        <Bike className="w-16 h-16 text-slate-300 dark:text-slate-500" />
                      </div>
                      <div className="p-4 flex flex-col flex-1">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg mb-1 dark:text-white">{bike.name}</h3>
                          <p className="text-slate-600 dark:text-slate-400 text-sm mb-1">{bike.brand}</p>
                          <p className="text-slate-500 dark:text-slate-500 text-xs mb-3 line-clamp-2">{bike.description}</p>
                        </div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">₹{bike.price?.toLocaleString('en-IN')}</span>
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                            <span className="text-sm font-medium dark:text-white">{bike.rating}</span>
                            {bike.reviews > 0 && <span className="text-xs text-slate-400">({bike.reviews})</span>}
                          </div>
                        </div>
                        <span className="inline-block text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full mb-3 w-fit">
                          {bike.category}
                        </span>
                        {(bike.condition && bike.condition !== 'New') && (
                          <span className={`inline-block text-xs px-2 py-1 rounded-full mb-3 ml-1 w-fit ${
                            bike.condition === 'Old' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300' : 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                          }`}>
                            {bike.condition === 'Old' ? '🔄 Pre-Owned' : '🔧 Modified'}
                          </span>
                        )}
                        <button className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                          View Details
                        </button>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Quick View Modal */}
      <QuickViewModal 
        bike={quickViewBike} 
        isOpen={!!quickViewBike} 
        onClose={() => setQuickViewBike(null)} 
      />
    </div>
  );
}
