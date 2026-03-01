import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Star, ShoppingCart, Minus, Plus, Truck, Shield, RotateCcw, Heart, Bike, GitCompareArrows, ThumbsUp, User, Calculator, Ruler, Bell, RotateCw } from 'lucide-react';
import { bikes as bikesAPI, reviews as reviewsAPI } from '../lib/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { useRecentlyViewed } from '../context/RecentlyViewedContext';
import EMICalculator from '../components/EMICalculator';
import SizeGuide from '../components/SizeGuide';
import ImageGallery from '../components/ImageGallery';
import SocialShare from '../components/SocialShare';
import StockNotification from '../components/StockNotification';
import CustomerPhotoGallery from '../components/CustomerPhotoGallery';
import { CustomersAlsoBought } from '../components/RecommendationEngine';
import Product360View from '../components/Product360View';
import PriceDropAlert from '../components/PriceDropAlert';
import { BikeAvailabilityShops } from '../components/NearbyShops';

export default function BikeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { addToCompare, isInCompare, compareList } = useCompare();
  const { addToRecentlyViewed, recentlyViewed } = useRecentlyViewed();

  const [bike, setBike] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const inWishlist = bike ? isInWishlist(bike._id) : false;
  const inCompare = bike ? isInCompare(bike._id) : false;

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewStats, setReviewStats] = useState({ total: 0, distribution: {} });
  const [reviewSort, setReviewSort] = useState('newest');
  
  // Feature toggles
  const [show360View, setShow360View] = useState(false);
  const [showPriceAlert, setShowPriceAlert] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  
  // Feature modals state
  const [showEMICalculator, setShowEMICalculator] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  useEffect(() => {
    bikesAPI.getById(id)
      .then(data => {
        setBike(data);
        addToRecentlyViewed(data);
      })
      .catch(() => setError('Failed to load bike details'))
      .finally(() => setIsLoading(false));
  }, [id]);

  useEffect(() => {
    if (id) {
      setReviewsLoading(true);
      reviewsAPI.getByBike(id, { sort: reviewSort })
        .then(data => {
          setReviews(data.reviews || []);
          setReviewStats({ total: data.total || 0, distribution: data.distribution || {} });
        })
        .catch(() => {})
        .finally(() => setReviewsLoading(false));
    }
  }, [id, reviewSort]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    setIsAddingToCart(true);
    setError('');
    try {
      await addToCart(bike._id, quantity);
      setSuccess('Added to cart!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to add to cart');
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleWishlist = () => {
    if (!bike) return;
    if (inWishlist) removeFromWishlist(bike._id);
    else addToWishlist(bike);
  };

  const handleCompare = () => {
    if (!bike) return;
    addToCompare(bike);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { navigate('/login'); return; }
    setSubmittingReview(true);
    try {
      const review = await reviewsAPI.add(id, newReview);
      setReviews([review, ...reviews]);
      setShowReviewForm(false);
      setNewReview({ rating: 5, title: '', comment: '' });
      setSuccess('Review submitted!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleHelpful = async (reviewId) => {
    try {
      await reviewsAPI.markHelpful(reviewId);
      setReviews(reviews.map(r => r._id === reviewId ? { ...r, helpful: (r.helpful || 0) + 1 } : r));
    } catch (err) {}
  };

  // Related bikes (same category, excluding current)
  const relatedBikes = recentlyViewed
    .filter(b => b._id !== id && b.category === bike?.category)
    .slice(0, 4);

  if (isLoading) return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="animate-pulse">
        <div className="grid md:grid-cols-2 gap-12">
          <div className="w-full h-96 bg-slate-200 rounded-lg" />
          <div className="space-y-4">
            <div className="h-8 bg-slate-200 rounded w-3/4" />
            <div className="h-4 bg-slate-200 rounded w-1/2" />
            <div className="h-12 bg-slate-200 rounded w-1/3" />
          </div>
        </div>
      </div>
    </div>
  );

  if (!bike) return (
    <div className="max-w-7xl mx-auto px-4 py-12 text-center">
      <Bike className="w-16 h-16 mx-auto mb-4 text-slate-300" />
      <h2 className="text-2xl font-bold mb-2">Bike not found</h2>
      <Link to="/bikes" className="text-blue-600 hover:underline">Back to Shop</Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button onClick={() => navigate(-1)} className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 mb-6 font-medium flex items-center gap-1">
        &larr; Back
      </button>

      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-8">
        <div className="grid md:grid-cols-2 gap-12">
          {/* Image Gallery / 360 View */}
          <div>
            {/* View Toggle */}
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setShow360View(false)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${!show360View ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'}`}
              >
                Gallery
              </button>
              <button
                onClick={() => setShow360View(true)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${show360View ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'}`}
              >
                <RotateCw className="w-4 h-4" />
                360° View
              </button>
            </div>
            
            {show360View ? (
              <Product360View 
                images={bike.images || [bike.image]}
                productName={bike.name}
              />
            ) : (
              <ImageGallery 
                images={bike.images || []} 
                mainImage={bike.image}
                name={bike.name}
              />
            )}
          </div>

          {/* Details */}
          <div>
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-4xl font-bold mb-2 dark:text-white">{bike.name}</h1>
                <p className="text-slate-600 dark:text-slate-400 text-lg mb-2">{bike.brand}</p>
                <div className="flex items-center gap-2 mb-2">
                  <span className="inline-block text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full">
                    {bike.category}
                  </span>
                  <span className={`inline-block text-xs px-2 py-1 rounded-full ${
                    (bike.condition || 'New') === 'New' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' :
                    bike.condition === 'Old' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300' :
                    'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                  }`}>
                    {(bike.condition || 'New') === 'New' ? '✨ Brand New' : bike.condition === 'Old' ? '🔄 Pre-Owned' : '🔧 Modified'}
                  </span>
                  {bike.year && (
                    <span className="inline-block text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded-full">
                      {bike.year}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={handleCompare} 
                  disabled={inCompare || compareList.length >= 4}
                  className={`p-2 rounded-full border transition-colors ${inCompare ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700 text-blue-500' : 'border-slate-300 dark:border-slate-600 text-slate-400 hover:text-blue-500'} disabled:opacity-50`}
                  title={inCompare ? 'In Compare' : 'Add to Compare'}
                >
                  <GitCompareArrows className="w-6 h-6" />
                </button>
                <button onClick={handleWishlist} className={`p-2 rounded-full border transition-colors ${inWishlist ? 'bg-red-50 dark:bg-red-900/30 border-red-300 dark:border-red-700 text-red-500' : 'border-slate-300 dark:border-slate-600 text-slate-400 hover:text-red-500'}`}>
                  <Heart className={`w-6 h-6 ${inWishlist ? 'fill-current' : ''}`} />
                </button>
                <button 
                  onClick={() => setShowPriceAlert(true)}
                  className="p-2 rounded-full border border-slate-300 dark:border-slate-600 text-slate-400 hover:text-green-500 hover:border-green-300 transition-colors"
                  title="Get Price Drop Alerts"
                >
                  <Bell className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4 mb-6 pb-6 border-b dark:border-slate-700">
              <div className="flex items-center gap-1">
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <span className="font-semibold dark:text-white">{bike.rating}</span>
              </div>
              {bike.reviews && <span className="text-slate-600 dark:text-slate-400">({bike.reviews} reviews)</span>}
              <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 text-xs px-2 py-1 rounded-full">{bike.category}</span>
            </div>

            <div className="mb-6">
              <span className="text-5xl font-bold text-blue-600 dark:text-blue-400">₹{bike.price?.toLocaleString('en-IN')}</span>
              {bike.inStock ? (
                <span className="ml-4 text-green-600 dark:text-green-400 font-medium text-sm">&#10003; In Stock</span>
              ) : (
                <span className="ml-4 text-red-500 dark:text-red-400 font-medium text-sm">Out of Stock</span>
              )}
            </div>

            {/* EMI & Size Guide Buttons */}
            <div className="flex gap-3 mb-4">
              <button
                onClick={() => setShowEMICalculator(true)}
                className="flex items-center gap-2 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
              >
                <Calculator className="w-4 h-4" /> EMI Options
              </button>
              <button
                onClick={() => setShowSizeGuide(true)}
                className="flex items-center gap-2 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
              >
                <Ruler className="w-4 h-4" /> Size Guide
              </button>
            </div>

            <p className="text-slate-600 dark:text-slate-400 mb-6">{bike.description}</p>

            {error && <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded mb-4">{error}</div>}
            {success && <div className="bg-green-100 dark:bg-green-900/30 border border-green-400 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded mb-4">{success}</div>}

            {/* Out of Stock Notification */}
            {!bike.inStock && (
              <div className="mb-6">
                <StockNotification bikeId={bike._id} bikeName={bike.name} />
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-6">
              <span className="font-medium dark:text-white">Quantity:</span>
              <div className="flex items-center border border-slate-300 dark:border-slate-600 rounded-lg">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-l-lg dark:text-white">
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 font-semibold dark:text-white">{quantity}</span>
                <button onClick={() => setQuantity(q => q + 1)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-r-lg dark:text-white">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={isAddingToCart || !bike.inStock}
              className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-slate-400 dark:disabled:bg-slate-600 font-semibold transition-colors flex items-center justify-center gap-2 mb-3"
            >
              <ShoppingCart className="w-5 h-5" />
              {isAddingToCart ? 'Adding...' : 'Add to Cart'}
            </button>

            {/* Social Share */}
            <div className="mb-4">
              <SocialShare 
                url={window.location.href}
                title={`Check out ${bike.name} at BikeHub!`}
              />
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t dark:border-slate-700">
              <div className="text-center">
                <Truck className="w-6 h-6 mx-auto mb-1 text-blue-600 dark:text-blue-400" />
                <p className="text-xs text-slate-600 dark:text-slate-400">Free Shipping</p>
              </div>
              <div className="text-center">
                <Shield className="w-6 h-6 mx-auto mb-1 text-blue-600 dark:text-blue-400" />
                <p className="text-xs text-slate-600 dark:text-slate-400">2 Year Warranty</p>
              </div>
              <div className="text-center">
                <RotateCcw className="w-6 h-6 mx-auto mb-1 text-blue-600 dark:text-blue-400" />
                <p className="text-xs text-slate-600 dark:text-slate-400">30-Day Returns</p>
              </div>
            </div>
          </div>
        </div>

        {/* EMI Calculator Modal */}
        {showEMICalculator && (
          <EMICalculator price={bike.price} onClose={() => setShowEMICalculator(false)} />
        )}

        {/* Size Guide Modal */}
        {showSizeGuide && (
          <SizeGuide category={bike.category} onClose={() => setShowSizeGuide(false)} />
        )}

        {/* Specifications */}
        <div className="mt-12 pt-8 border-t dark:border-slate-700">
          <h2 className="text-2xl font-semibold mb-6 dark:text-white">Specifications</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-lg">
            {[
              { label: 'Category', value: bike.category },
              { label: 'Brand', value: bike.brand },
              { label: 'Frame Size', value: bike.frameSize || 'N/A' },
              { label: 'Wheel Size', value: bike.wheelSize || 'N/A' },
              { label: 'Material', value: bike.material || 'N/A' },
              { label: 'Gears', value: bike.gears || 'N/A' },
              { label: 'Color', value: bike.color || 'N/A' },
              { label: 'Weight', value: bike.weight || 'N/A' },
            ].map(spec => (
              <div key={spec.label}>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">{spec.label}</p>
                <p className="font-medium capitalize dark:text-white">{spec.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Customer Photo Gallery */}
        <div className="mt-12 pt-8 border-t dark:border-slate-700">
          <CustomerPhotoGallery bikeId={bike._id} />
        </div>

        {/* Reviews Section */}
        <div className="mt-12 pt-8 border-t dark:border-slate-700">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold dark:text-white">Customer Reviews</h2>
            {isAuthenticated && (
              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Write a Review
              </button>
            )}
          </div>

          {/* Review Summary */}
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div className="text-center p-6 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
              <div className="text-5xl font-bold text-blue-600 dark:text-blue-400 mb-2">{bike.rating}</div>
              <div className="flex justify-center mb-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <Star
                    key={star}
                    className={`w-5 h-5 ${star <= bike.rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-300 dark:text-slate-600'}`}
                  />
                ))}
              </div>
              <p className="text-slate-600 dark:text-slate-400">{reviewStats.total} reviews</p>
            </div>
            <div className="col-span-2 space-y-2">
              {[5, 4, 3, 2, 1].map(rating => (
                <div key={rating} className="flex items-center gap-3">
                  <span className="w-12 text-sm dark:text-slate-400">{rating} stars</span>
                  <div className="flex-1 h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-yellow-400"
                      style={{ width: `${reviewStats.total > 0 ? ((reviewStats.distribution[rating] || 0) / reviewStats.total) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="w-8 text-sm text-slate-500 dark:text-slate-400">{reviewStats.distribution[rating] || 0}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Review Form */}
          {showReviewForm && (
            <form onSubmit={handleSubmitReview} className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-lg mb-8">
              <h3 className="font-semibold mb-4 dark:text-white">Write Your Review</h3>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2 dark:text-slate-300">Rating</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewReview(prev => ({ ...prev, rating: star }))}
                      className="p-1"
                    >
                      <Star
                        className={`w-8 h-8 ${star <= newReview.rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-300 dark:text-slate-600'}`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2 dark:text-slate-300">Title</label>
                <input
                  type="text"
                  value={newReview.title}
                  onChange={(e) => setNewReview(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg dark:bg-slate-800 dark:text-white"
                  placeholder="Summarize your review"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2 dark:text-slate-300">Review</label>
                <textarea
                  value={newReview.comment}
                  onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                  className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg h-32 dark:bg-slate-800 dark:text-white"
                  placeholder="Share your experience with this bike"
                  required
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-slate-400"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowReviewForm(false)}
                  className="px-6 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 dark:text-white"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Sort Reviews */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-slate-600 dark:text-slate-400">{reviewStats.total} reviews</p>
            <select
              value={reviewSort}
              onChange={(e) => setReviewSort(e.target.value)}
              className="p-2 border border-slate-300 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Rated</option>
              <option value="lowest">Lowest Rated</option>
              <option value="helpful">Most Helpful</option>
            </select>
          </div>

          {/* Reviews List */}
          {reviewsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="animate-pulse p-4 border dark:border-slate-700 rounded-lg">
                  <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-2" />
                  <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                </div>
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-12 text-slate-500 dark:text-slate-400">
              <p>No reviews yet. Be the first to review this bike!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {reviews.map(review => (
                <div key={review._id} className="p-6 border dark:border-slate-700 rounded-lg">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        </div>
                        <span className="font-medium dark:text-white">{review.user?.name || 'Anonymous'}</span>
                        {review.verified && (
                          <span className="text-xs bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-400 px-2 py-0.5 rounded">Verified Purchase</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map(star => (
                            <Star
                              key={star}
                              className={`w-4 h-4 ${star <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-300 dark:text-slate-600'}`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-slate-500 dark:text-slate-400">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <h4 className="font-semibold mb-2 dark:text-white">{review.title}</h4>
                  <p className="text-slate-600 dark:text-slate-400 mb-4">{review.comment}</p>
                  <button
                    onClick={() => handleHelpful(review._id)}
                    className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    <ThumbsUp className="w-4 h-4" />
                    Helpful ({review.helpful || 0})
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Nearby Shops - Where to Buy */}
        <div className="mt-12 pt-8 border-t dark:border-slate-700">
          <BikeAvailabilityShops bikeId={bike._id} bikeName={bike.name} />
        </div>

        {/* Customers Also Bought */}
        <div className="mt-12 pt-8 border-t dark:border-slate-700">
          <CustomersAlsoBought bikeId={bike._id} />
        </div>

        {/* Recently Viewed */}
        {recentlyViewed.filter(b => b._id !== id).length > 0 && (
          <div className="mt-12 pt-8 border-t dark:border-slate-700">
            <h2 className="text-2xl font-semibold mb-6 dark:text-white">Recently Viewed</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {recentlyViewed.filter(b => b._id !== id).slice(0, 4).map(item => (
                <Link key={item._id} to={`/bikes/${item._id}`} className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <img src={item.image} alt={item.name} className="w-full h-24 object-cover rounded mb-2" />
                  <h4 className="font-medium text-sm truncate dark:text-white">{item.name}</h4>
                  <p className="text-blue-600 dark:text-blue-400 font-bold">₹{item.price?.toLocaleString('en-IN')}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Price Drop Alert Modal */}
      {showPriceAlert && bike && (
        <PriceDropAlert
          bike={bike}
          onClose={() => setShowPriceAlert(false)}
        />
      )}
    </div>
  );
}
