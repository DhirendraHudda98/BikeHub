import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Star, ShoppingCart, Heart, GitCompareArrows, Eye, ChevronLeft, ChevronRight, Truck, Shield, RotateCcw } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { useAuth } from '../context/AuthContext';

export default function QuickViewModal({ bike, isOpen, onClose }) {
  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isAdding, setIsAdding] = useState(false);
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { addToCompare, isInCompare } = useCompare();
  const { isAuthenticated } = useAuth();

  if (!isOpen || !bike) return null;

  const images = bike.images?.length > 0 ? bike.images : [bike.image];
  const inWishlist = isInWishlist(bike._id);
  const inCompare = isInCompare(bike._id);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      onClose();
      return;
    }
    setIsAdding(true);
    try {
      await addToCart(bike._id, quantity);
    } finally {
      setIsAdding(false);
    }
  };

  const handleWishlist = () => {
    if (inWishlist) {
      removeFromWishlist(bike._id);
    } else {
      addToWishlist(bike);
    }
  };

  const handleCompare = () => {
    addToCompare(bike);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden transform transition-all">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 bg-white/80 dark:bg-slate-700/80 rounded-full hover:bg-white dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid md:grid-cols-2">
            {/* Image Section */}
            <div className="relative bg-slate-100 dark:bg-slate-900 p-6">
              {/* Main Image */}
              <div className="relative aspect-square rounded-xl overflow-hidden">
                <img
                  src={images[currentImageIndex] || '/placeholder-bike.png'}
                  alt={bike.name}
                  className="w-full h-full object-cover"
                />
                
                {/* Sale Badge */}
                {bike.originalPrice && bike.originalPrice > bike.price && (
                  <span className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                    -{Math.round((1 - bike.price / bike.originalPrice) * 100)}% OFF
                  </span>
                )}

                {/* Image Navigation */}
                {images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full hover:bg-white shadow-lg"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full hover:bg-white shadow-lg"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnail Dots */}
              {images.length > 1 && (
                <div className="flex justify-center gap-2 mt-4">
                  {images.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentImageIndex(idx)}
                      className={`w-2 h-2 rounded-full transition-all ${
                        idx === currentImageIndex 
                          ? 'w-6 bg-blue-600' 
                          : 'bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Details Section */}
            <div className="p-6 md:p-8 flex flex-col">
              {/* Brand & Category */}
              <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-2">
                <span>{bike.brand}</span>
                <span>•</span>
                <span>{bike.category}</span>
              </div>

              {/* Name */}
              <h2 className="text-2xl font-bold dark:text-white mb-2">{bike.name}</h2>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(bike.rating || 0)
                          ? 'text-yellow-400 fill-yellow-400'
                          : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-slate-500">
                  ({bike.reviewCount || 0} reviews)
                </span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-4">
                <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  ₹{bike.price?.toLocaleString('en-IN')}
                </span>
                {bike.originalPrice && bike.originalPrice > bike.price && (
                  <span className="text-lg text-slate-400 line-through">
                    ₹{bike.originalPrice?.toLocaleString('en-IN')}
                  </span>
                )}
              </div>

              {/* Stock Status */}
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium mb-4 w-fit ${
                bike.inStock 
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              }`}>
                <span className={`w-2 h-2 rounded-full ${bike.inStock ? 'bg-green-500' : 'bg-red-500'}`} />
                {bike.inStock ? 'In Stock' : 'Out of Stock'}
              </div>

              {/* Short Description */}
              <p className="text-slate-600 dark:text-slate-300 text-sm mb-6 line-clamp-3">
                {bike.description || 'Experience the thrill of riding with this exceptional bike. Perfect for both beginners and experienced riders.'}
              </p>

              {/* Quick Specs */}
              {(bike.engine || bike.displacement || bike.power) && (
                <div className="grid grid-cols-3 gap-3 mb-6">
                  {bike.engine && (
                    <div className="bg-slate-50 dark:bg-slate-700 p-3 rounded-lg text-center">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Engine</p>
                      <p className="font-semibold text-sm dark:text-white">{bike.engine}</p>
                    </div>
                  )}
                  {bike.displacement && (
                    <div className="bg-slate-50 dark:bg-slate-700 p-3 rounded-lg text-center">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Displacement</p>
                      <p className="font-semibold text-sm dark:text-white">{bike.displacement}</p>
                    </div>
                  )}
                  {bike.power && (
                    <div className="bg-slate-50 dark:bg-slate-700 p-3 rounded-lg text-center">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Power</p>
                      <p className="font-semibold text-sm dark:text-white">{bike.power}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Quantity & Add to Cart */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center border dark:border-slate-600 rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    -
                  </button>
                  <span className="px-4 py-2 border-x dark:border-slate-600 dark:text-white">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={handleAddToCart}
                  disabled={!bike.inStock || isAdding}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white py-3 rounded-lg font-semibold transition-colors"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {isAdding ? 'Adding...' : 'Add to Cart'}
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 mb-6">
                <button
                  onClick={handleWishlist}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 border rounded-lg transition-colors ${
                    inWishlist 
                      ? 'border-red-500 text-red-500 bg-red-50 dark:bg-red-900/20' 
                      : 'border-slate-300 dark:border-slate-600 hover:border-red-500 hover:text-red-500'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${inWishlist ? 'fill-red-500' : ''}`} />
                  <span className="text-sm">{inWishlist ? 'In Wishlist' : 'Wishlist'}</span>
                </button>
                <button
                  onClick={handleCompare}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 border rounded-lg transition-colors ${
                    inCompare 
                      ? 'border-blue-500 text-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                      : 'border-slate-300 dark:border-slate-600 hover:border-blue-500 hover:text-blue-500'
                  }`}
                >
                  <GitCompareArrows className="w-4 h-4" />
                  <span className="text-sm">{inCompare ? 'Comparing' : 'Compare'}</span>
                </button>
              </div>

              {/* Features */}
              <div className="grid grid-cols-3 gap-3 pt-4 border-t dark:border-slate-700">
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <Truck className="w-4 h-4 text-blue-600" />
                  <span>Free Shipping</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <Shield className="w-4 h-4 text-green-600" />
                  <span>2yr Warranty</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <RotateCcw className="w-4 h-4 text-orange-600" />
                  <span>Easy Returns</span>
                </div>
              </div>

              {/* View Full Details Link */}
              <Link
                to={`/bikes/${bike._id}`}
                onClick={onClose}
                className="mt-6 flex items-center justify-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
              >
                <Eye className="w-4 h-4" />
                View Full Details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
