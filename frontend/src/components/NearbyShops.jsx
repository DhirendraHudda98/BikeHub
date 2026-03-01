import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Clock, Mail, Star, ExternalLink, X, ChevronDown, ChevronUp, MessageCircle, CheckCircle, XCircle, Search } from 'lucide-react';
import { shops as shopsAPI } from '../lib/api';

// Component to show shops that have a specific bike
export function BikeAvailabilityShops({ bikeId, bikeName }) {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!bikeId) return;
    shopsAPI.getByBike(bikeId)
      .then(data => setShops(Array.isArray(data) ? data : []))
      .catch(() => setShops([]))
      .finally(() => setLoading(false));
  }, [bikeId]);

  if (loading) {
    return (
      <div className="animate-pulse space-y-3">
        <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-48" />
        <div className="h-20 bg-slate-200 dark:bg-slate-700 rounded" />
      </div>
    );
  }

  if (shops.length === 0) {
    return (
      <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
        <div className="flex items-center gap-2 text-orange-700 dark:text-orange-400">
          <MapPin className="w-5 h-5" />
          <span className="font-medium">No nearby shops have this bike currently</span>
        </div>
        <p className="text-sm text-orange-600 dark:text-orange-500 mt-1">Check back later or contact us for availability</p>
      </div>
    );
  }

  const displayShops = expanded ? shops : shops.slice(0, 2);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold dark:text-white flex items-center gap-2">
          <MapPin className="w-5 h-5 text-blue-600" />
          Available at {shops.length} Nearby Shop{shops.length > 1 ? 's' : ''}
        </h3>
      </div>

      <div className="space-y-3">
        {displayShops.map(shop => (
          <ShopCard key={shop._id} shop={shop} compact />
        ))}
      </div>

      {shops.length > 2 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium"
        >
          {expanded ? (
            <>Show Less <ChevronUp className="w-4 h-4" /></>
          ) : (
            <>View All {shops.length} Shops <ChevronDown className="w-4 h-4" /></>
          )}
        </button>
      )}
    </div>
  );
}

// Compact shop card used inside BikeDetail
function ShopCard({ shop, compact }) {
  const availability = shop.bikeAvailability;

  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold dark:text-white">{shop.name}</h4>
            {availability?.inStock ? (
              <span className="inline-flex items-center gap-1 text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full">
                <CheckCircle className="w-3 h-3" /> In Stock
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-2 py-0.5 rounded-full">
                <XCircle className="w-3 h-3" /> Out of Stock
              </span>
            )}
          </div>

          <div className="mt-2 space-y-1 text-sm text-slate-600 dark:text-slate-400">
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
              {shop.address}, {shop.city} - {shop.pincode}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <a href={`tel:${shop.phone}`} className="hover:text-blue-600 dark:hover:text-blue-400">{shop.phone}</a>
            </p>
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
              {shop.openingHours} {shop.closedOn !== 'None' ? `(Closed: ${shop.closedOn})` : '(Open all days)'}
            </p>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-1 mt-2">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="text-sm font-medium dark:text-white">{shop.rating}</span>
            <span className="text-xs text-slate-400">({shop.totalReviews} reviews)</span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col gap-2 ml-4">
          <a
            href={`tel:${shop.phone}`}
            className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white text-xs font-medium rounded-lg hover:bg-green-700 transition-colors"
          >
            <Phone className="w-3 h-3" /> Call
          </a>
          {shop.whatsapp && (
            <a
              href={`https://wa.me/${shop.whatsapp.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 text-white text-xs font-medium rounded-lg hover:bg-emerald-600 transition-colors"
            >
              <MessageCircle className="w-3 h-3" /> WhatsApp
            </a>
          )}
          {shop.mapUrl && (
            <a
              href={shop.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <MapPin className="w-3 h-3" /> Map
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

// Full Nearby Shops page/section component
export default function NearbyShops() {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedShop, setExpandedShop] = useState(null);

  useEffect(() => {
    shopsAPI.getCities().then(setCities).catch(() => {});
    loadShops();
  }, []);

  const loadShops = (params = {}) => {
    setLoading(true);
    shopsAPI.getAll(params)
      .then(data => setShops(Array.isArray(data) ? data : []))
      .catch(() => setShops([]))
      .finally(() => setLoading(false));
  };

  const handleCityChange = (city) => {
    setSelectedCity(city);
    loadShops(city ? { city } : {});
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadShops(searchQuery ? { search: searchQuery } : {});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold dark:text-white mb-4">Nearby Bike Shops</h1>
        <p className="text-slate-600 dark:text-slate-400 text-lg">Find authorized dealers and shops near you</p>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search shops by name, city..."
              className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors">
            Search
          </button>
        </form>
        <select
          value={selectedCity}
          onChange={(e) => handleCityChange(e.target.value)}
          className="px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Cities</option>
          {cities.map(city => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>
      </div>

      {/* Shops List */}
      {loading ? (
        <div className="grid md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 animate-pulse">
              <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-4" />
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full mb-2" />
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-2" />
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : shops.length === 0 ? (
        <div className="text-center py-16">
          <MapPin className="w-16 h-16 mx-auto mb-4 text-slate-300 dark:text-slate-600" />
          <h3 className="text-xl font-medium text-slate-600 dark:text-slate-400 mb-2">No shops found</h3>
          <p className="text-slate-500 dark:text-slate-500">Try a different city or search term</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {shops.map(shop => (
            <div key={shop._id} className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-lg transition-shadow overflow-hidden border border-slate-200 dark:border-slate-700">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold dark:text-white">{shop.name}</h3>
                    <div className="flex items-center gap-1 mt-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      <span className="text-sm font-semibold dark:text-white">{shop.rating}</span>
                      <span className="text-xs text-slate-400">({shop.totalReviews} reviews)</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {shop.brands?.slice(0, 3).map(brand => (
                      <span key={brand} className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full">
                        {brand}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Contact Info */}
                <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400 mb-4">
                  <p className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                    <span>{shop.address}, {shop.city}, {shop.state} - {shop.pincode}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <a href={`tel:${shop.phone}`} className="hover:text-blue-600 font-medium">{shop.phone}</a>
                  </p>
                  {shop.email && (
                    <p className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-blue-500 flex-shrink-0" />
                      <a href={`mailto:${shop.email}`} className="hover:text-blue-600">{shop.email}</a>
                    </p>
                  )}
                  <p className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-orange-500 flex-shrink-0" />
                    {shop.openingHours} {shop.closedOn !== 'None' ? `• Closed: ${shop.closedOn}` : '• Open all days'}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 mb-4">
                  <a href={`tel:${shop.phone}`} className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors">
                    <Phone className="w-4 h-4" /> Call Now
                  </a>
                  {shop.whatsapp && (
                    <a href={`https://wa.me/${shop.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-emerald-500 text-white text-sm font-medium rounded-lg hover:bg-emerald-600 transition-colors">
                      <MessageCircle className="w-4 h-4" /> WhatsApp
                    </a>
                  )}
                  {shop.mapUrl && (
                    <a href={shop.mapUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-1 px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
                      <ExternalLink className="w-4 h-4" /> Map
                    </a>
                  )}
                </div>

                {/* Available Bikes - Expandable */}
                {shop.availableBikes && shop.availableBikes.length > 0 && (
                  <div>
                    <button
                      onClick={() => setExpandedShop(expandedShop === shop._id ? null : shop._id)}
                      className="flex items-center justify-between w-full text-sm font-medium text-slate-700 dark:text-slate-300 py-2 border-t dark:border-slate-700"
                    >
                      <span>{shop.availableBikes.length} Bikes Available</span>
                      {expandedShop === shop._id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    {expandedShop === shop._id && (
                      <div className="space-y-2 mt-2">
                        {shop.availableBikes.map((ab, idx) => (
                          <div key={idx} className="flex items-center justify-between bg-slate-50 dark:bg-slate-900/50 rounded-lg p-3">
                            <div className="flex items-center gap-3">
                              {ab.bike?.image && (
                                <img src={ab.bike.image} alt={ab.bike?.name} className="w-12 h-12 object-cover rounded" />
                              )}
                              <div>
                                <p className="font-medium text-sm dark:text-white">{ab.bike?.name || 'Unknown Bike'}</p>
                                <p className="text-xs text-slate-500">{ab.bike?.brand} • {ab.condition || 'New'}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              {ab.bike?.price && (
                                <p className="font-bold text-blue-600 dark:text-blue-400 text-sm">₹{ab.bike.price.toLocaleString('en-IN')}</p>
                              )}
                              {ab.inStock ? (
                                <span className="text-xs text-green-600 dark:text-green-400">In Stock</span>
                              ) : (
                                <span className="text-xs text-red-500">Out of Stock</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
