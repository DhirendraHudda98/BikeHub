import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Star, Check, Minus, ShoppingCart, GitCompareArrows, Bike, Package, CheckCircle, AlertCircle } from 'lucide-react';
import { useCompare } from '../context/CompareContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { comparison } from '../lib/api';

export default function Compare() {
  const { compareList, removeFromCompare, clearCompare } = useCompare();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const [specs, setSpecs] = useState([]);
  const [addingToCart, setAddingToCart] = useState({});
  const [bulkAddStatus, setBulkAddStatus] = useState({ loading: false, success: [], failed: [] });
  const [selectedBikes, setSelectedBikes] = useState([]);

  useEffect(() => {
    comparison.getSpecs().then(data => setSpecs(data.specs || []));
  }, []);

  // Initialize selected bikes when compareList changes
  useEffect(() => {
    setSelectedBikes(compareList.filter(b => b.inStock).map(b => b._id));
  }, [compareList]);

  const handleAddToCart = async (bikeId) => {
    if (!isAuthenticated) return;
    setAddingToCart(prev => ({ ...prev, [bikeId]: true }));
    try {
      await addToCart(bikeId, 1);
    } finally {
      setAddingToCart(prev => ({ ...prev, [bikeId]: false }));
    }
  };

  const toggleBikeSelection = (bikeId) => {
    setSelectedBikes(prev => 
      prev.includes(bikeId) 
        ? prev.filter(id => id !== bikeId)
        : [...prev, bikeId]
    );
  };

  const handleBulkAddToCart = async () => {
    if (!isAuthenticated || selectedBikes.length === 0) return;
    
    setBulkAddStatus({ loading: true, success: [], failed: [] });
    const success = [];
    const failed = [];

    for (const bikeId of selectedBikes) {
      try {
        await addToCart(bikeId, 1);
        success.push(bikeId);
      } catch (err) {
        failed.push(bikeId);
      }
    }

    setBulkAddStatus({ loading: false, success, failed });
    
    // Clear status after 3 seconds
    setTimeout(() => {
      setBulkAddStatus({ loading: false, success: [], failed: [] });
    }, 3000);
  };

  const selectAllInStock = () => {
    setSelectedBikes(compareList.filter(b => b.inStock).map(b => b._id));
  };

  const deselectAll = () => {
    setSelectedBikes([]);
  };

  const formatValue = (bike, spec) => {
    const value = bike[spec.key];
    
    if (value === undefined || value === null || value === '') {
      return <Minus className="w-4 h-4 text-slate-300 mx-auto" />;
    }
    
    if (spec.format === 'currency') {
      return <span className="font-bold text-blue-600">₹{value?.toLocaleString('en-IN')}</span>;
    }
    
    if (spec.format === 'rating') {
      return (
        <div className="flex items-center justify-center gap-1">
          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
          <span>{value}</span>
        </div>
      );
    }
    
    if (spec.format === 'boolean') {
      return value ? (
        <Check className="w-5 h-5 text-green-500 mx-auto" />
      ) : (
        <X className="w-5 h-5 text-red-500 mx-auto" />
      );
    }
    
    return <span className="capitalize">{value}</span>;
  };

  if (compareList.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <GitCompareArrows className="w-16 h-16 mx-auto mb-4 text-slate-300" />
        <h2 className="text-2xl font-bold mb-2">No bikes to compare</h2>
        <p className="text-slate-600 mb-6">Add bikes from the shop to compare their features</p>
        <Link to="/bikes" className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
          <Bike className="w-5 h-5" />
          Browse Bikes
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Compare Bikes</h1>
        <div className="flex items-center gap-4">
          {/* Bulk Add to Cart Section */}
          {isAuthenticated && compareList.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                onClick={selectedBikes.length === compareList.filter(b => b.inStock).length ? deselectAll : selectAllInStock}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                {selectedBikes.length === compareList.filter(b => b.inStock).length ? 'Deselect All' : 'Select All In Stock'}
              </button>
              <button
                onClick={handleBulkAddToCart}
                disabled={bulkAddStatus.loading || selectedBikes.length === 0}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-slate-400 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                <Package className="w-4 h-4" />
                {bulkAddStatus.loading 
                  ? 'Adding...' 
                  : `Add ${selectedBikes.length} to Cart`}
              </button>
            </div>
          )}
          <button
            onClick={clearCompare}
            className="text-red-600 hover:text-red-700 font-medium"
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Bulk Add Status */}
      {(bulkAddStatus.success.length > 0 || bulkAddStatus.failed.length > 0) && (
        <div className={`mb-6 p-4 rounded-lg ${bulkAddStatus.failed.length > 0 ? 'bg-yellow-50 border border-yellow-200' : 'bg-green-50 border border-green-200'}`}>
          <div className="flex items-center gap-2">
            {bulkAddStatus.failed.length === 0 ? (
              <>
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-green-700 font-medium">
                  Successfully added {bulkAddStatus.success.length} bike(s) to cart!
                </span>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-yellow-600" />
                <span className="text-yellow-700 font-medium">
                  Added {bulkAddStatus.success.length} bike(s), {bulkAddStatus.failed.length} failed
                </span>
              </>
            )}
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="p-4 text-left bg-slate-50 w-40">Feature</th>
                {compareList.map(bike => (
                  <th key={bike._id} className="p-4 text-center min-w-[200px] relative">
                    {/* Selection Checkbox */}
                    {isAuthenticated && bike.inStock && (
                      <div className="absolute top-2 left-2">
                        <input
                          type="checkbox"
                          checked={selectedBikes.includes(bike._id)}
                          onChange={() => toggleBikeSelection(bike._id)}
                          className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                        />
                      </div>
                    )}
                    <button
                      onClick={() => removeFromCompare(bike._id)}
                      className="absolute top-2 right-2 p-1 text-slate-400 hover:text-red-500"
                    >
                      <X className="w-5 h-5" />
                    </button>
                    <Link to={`/bikes/${bike._id}`}>
                      <img
                        src={bike.image || '/placeholder-bike.png'}
                        alt={bike.name}
                        className="w-32 h-24 object-cover mx-auto rounded-lg mb-2"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                        }}
                      />
                      <h3 className="font-semibold text-lg hover:text-blue-600">{bike.name}</h3>
                    </Link>
                    <p className="text-sm text-slate-600 mb-3">{bike.brand}</p>
                    <button
                      onClick={() => handleAddToCart(bike._id)}
                      disabled={addingToCart[bike._id] || !bike.inStock}
                      className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-slate-400 text-sm"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      {addingToCart[bike._id] ? 'Adding...' : 'Add to Cart'}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {specs.map((spec, idx) => (
                <tr key={spec.key} className={idx % 2 === 0 ? 'bg-slate-50' : ''}>
                  <td className="p-4 font-medium text-slate-700">{spec.label}</td>
                  {compareList.map(bike => (
                    <td key={bike._id} className="p-4 text-center">
                      {formatValue(bike, spec)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add more bikes */}
      {compareList.length < 4 && (
        <div className="mt-8 text-center">
          <Link
            to="/bikes"
            className="inline-flex items-center gap-2 border-2 border-dashed border-slate-300 text-slate-600 px-6 py-3 rounded-lg hover:border-blue-500 hover:text-blue-600"
          >
            + Add more bikes to compare ({4 - compareList.length} slots left)
          </Link>
        </div>
      )}
    </div>
  );
}
