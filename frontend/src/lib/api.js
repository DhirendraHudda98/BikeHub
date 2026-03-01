const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function apiCall(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const token = localStorage.getItem('token');

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    credentials: 'include',
    ...options,
  };

  const response = await fetch(url, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
}

export const auth = {
  register: (data) =>
    apiCall('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) =>
    apiCall('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => apiCall('/auth/logout', { method: 'POST' }),
  me: () => apiCall('/auth/me'),
  updateProfile: (data) =>
    apiCall('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }),
  changePassword: (data) =>
    apiCall('/auth/change-password', { method: 'PUT', body: JSON.stringify(data) }),
};

export const bikes = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiCall(`/bikes${qs ? '?' + qs : ''}`);
  },
  getById: (id) => apiCall(`/bikes/${id}`),
  getCategories: () => apiCall('/bikes/categories/all'),
  getBrands: () => apiCall('/bikes/brands/all'),
  search: (query) => apiCall(`/bikes/search?q=${encodeURIComponent(query)}`),
};

export const cart = {
  get: () => apiCall('/cart'),
  add: (bikeId, quantity = 1) =>
    apiCall('/cart/add', { method: 'POST', body: JSON.stringify({ bikeId, quantity }) }),
  update: (cartItemId, quantity) =>
    apiCall(`/cart/update/${cartItemId}`, { method: 'PUT', body: JSON.stringify({ quantity }) }),
  remove: (cartItemId) => apiCall(`/cart/remove/${cartItemId}`, { method: 'DELETE' }),
  clear: () => apiCall('/cart/clear', { method: 'DELETE' }),
};

export const orders = {
  create: (data) =>
    apiCall('/orders/create', { method: 'POST', body: JSON.stringify(data) }),
  getAll: () => apiCall('/orders'),
  getById: (id) => apiCall(`/orders/${id}`),
  reorder: (id) =>
    apiCall(`/orders/${id}/reorder`, { method: 'POST' }),
  cancel: (id) =>
    apiCall(`/orders/${id}/cancel`, { method: 'POST' }),
};

export const reviews = {
  getByBike: (bikeId, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiCall(`/reviews/bike/${bikeId}${qs ? '?' + qs : ''}`);
  },
  add: (bikeId, data) =>
    apiCall(`/reviews/bike/${bikeId}`, { method: 'POST', body: JSON.stringify(data) }),
  markHelpful: (reviewId) =>
    apiCall(`/reviews/${reviewId}/helpful`, { method: 'POST' }),
  getMyReviews: () => apiCall('/reviews/my-reviews'),
  update: (reviewId, data) =>
    apiCall(`/reviews/${reviewId}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (reviewId) =>
    apiCall(`/reviews/${reviewId}`, { method: 'DELETE' }),
};

export const comparison = {
  getBikes: (bikeIds) =>
    apiCall('/comparison/bikes', { method: 'POST', body: JSON.stringify({ bikeIds }) }),
  getSpecs: () => apiCall('/comparison/specs'),
};

export const coupons = {
  validate: (code, cartTotal) =>
    apiCall('/coupons/validate', { method: 'POST', body: JSON.stringify({ code, cartTotal }) }),
  apply: (code, cartTotal) =>
    apiCall('/coupons/apply', { method: 'POST', body: JSON.stringify({ code, cartTotal }) }),
};

export const contact = {
  submit: (data) =>
    apiCall('/contact/submit', { method: 'POST', body: JSON.stringify(data) }),
  getFaqs: () => apiCall('/contact/faqs'),
  getSupport: () => apiCall('/contact/support'),
  subscribeNewsletter: (data) =>
    apiCall('/contact/newsletter/subscribe', { method: 'POST', body: JSON.stringify(data) }),
  unsubscribeNewsletter: (email) =>
    apiCall('/contact/newsletter/unsubscribe', { method: 'POST', body: JSON.stringify({ email }) }),
};

export const admin = {
  getStats: () => apiCall('/admin/stats'),
  getOrders: () => apiCall('/admin/orders'),
  getUsers: () => apiCall('/admin/users'),
  updateUser: (id, data) =>
    apiCall(`/admin/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  addBike: (data) =>
    apiCall('/admin/bikes/add', { method: 'POST', body: JSON.stringify(data) }),
  updateBike: (id, data) =>
    apiCall(`/admin/bikes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBike: (id) => apiCall(`/admin/bikes/${id}`, { method: 'DELETE' }),
  updateOrderStatus: (id, status) =>
    apiCall(`/admin/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  getContacts: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiCall(`/contact/all${qs ? '?' + qs : ''}`);
  },
  updateContact: (id, data) =>
    apiCall(`/contact/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  getNewsletterSubscribers: () => apiCall('/contact/newsletter/subscribers'),
  getCoupons: () => apiCall('/coupons/all'),
  createCoupon: (data) =>
    apiCall('/coupons/create', { method: 'POST', body: JSON.stringify(data) }),
  updateCoupon: (id, data) =>
    apiCall(`/coupons/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCoupon: (id) =>
    apiCall(`/coupons/${id}`, { method: 'DELETE' }),
};

// Gift Cards
export const giftCards = {
  purchase: (data) =>
    apiCall('/giftcards/purchase', { method: 'POST', body: JSON.stringify(data) }),
  checkBalance: (code) => apiCall(`/giftcards/check/${code}`),
  apply: (code, orderTotal) =>
    apiCall('/giftcards/apply', { method: 'POST', body: JSON.stringify({ code, orderTotal }) }),
  redeem: (code, amount, orderId) =>
    apiCall('/giftcards/redeem', { method: 'POST', body: JSON.stringify({ code, amount, orderId }) }),
  getMyCards: () => apiCall('/giftcards/my-cards'),
};

// Loyalty & Referral
export const loyalty = {
  getMyPoints: () => apiCall('/loyalty/my-points'),
  calculatePoints: (orderTotal) =>
    apiCall('/loyalty/calculate', { method: 'POST', body: JSON.stringify({ orderTotal }) }),
  redeemPoints: (points) =>
    apiCall('/loyalty/redeem', { method: 'POST', body: JSON.stringify({ points }) }),
  getReferralInfo: () => apiCall('/loyalty/referral'),
  applyReferral: (referralCode, newUserId) =>
    apiCall('/loyalty/apply-referral', { method: 'POST', body: JSON.stringify({ referralCode, newUserId }) }),
  awardReferralBonus: () =>
    apiCall('/loyalty/award-referral-bonus', { method: 'POST' }),
};

// Features (Stock notifications, Customer photos, Flash sales, Recommendations, Price Alerts, Abandoned Cart)
export const features = {
  // Stock notifications
  subscribeStockNotify: (email, bikeId) =>
    apiCall('/features/stock-notify', { method: 'POST', body: JSON.stringify({ email, bikeId }) }),
  checkStockNotify: (bikeId, email) =>
    apiCall(`/features/stock-notify/${bikeId}?email=${encodeURIComponent(email || '')}`),
  
  // Customer photos
  uploadPhoto: (data) =>
    apiCall('/features/photos', { method: 'POST', body: JSON.stringify(data) }),
  getBikePhotos: (bikeId) => apiCall(`/features/photos/bike/${bikeId}`),
  likePhoto: (photoId) =>
    apiCall(`/features/photos/${photoId}/like`, { method: 'POST' }),
  getMyPhotos: () => apiCall('/features/photos/my'),
  
  // Flash sales
  getFlashSales: () => apiCall('/features/flash-sales'),
  getUpcomingFlashSales: () => apiCall('/features/flash-sales/upcoming'),
  
  // Recommendations
  getSimilarBikes: (bikeId) => apiCall(`/features/similar/${bikeId}`),
  getRecommendations: () => apiCall('/features/recommendations'),

  // Price Drop Alerts
  subscribePriceAlert: (data) =>
    apiCall('/features/price-alerts', { method: 'POST', body: JSON.stringify(data) }),
  getMyPriceAlerts: () => apiCall('/features/price-alerts'),
  checkPriceAlert: (bikeId, email) =>
    apiCall(`/features/price-alerts/${bikeId}?email=${encodeURIComponent(email || '')}`),
  deletePriceAlert: (alertId) =>
    apiCall(`/features/price-alerts/${alertId}`, { method: 'DELETE' }),

  // Abandoned Cart
  trackAbandonedCart: (data) =>
    apiCall('/features/abandoned-cart', { method: 'POST', body: JSON.stringify(data) }),
  recoverCart: (token) =>
    apiCall(`/features/abandoned-cart/recover/${token}`),
  markCartRecovered: (recoveryToken, orderId) =>
    apiCall('/features/abandoned-cart/recovered', { method: 'POST', body: JSON.stringify({ recoveryToken, orderId }) }),
  getAbandonedCartStats: () => apiCall('/features/abandoned-cart/stats'),
};

// Nearby Shops
export const shops = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiCall(`/shops${qs ? '?' + qs : ''}`);
  },
  getByBike: (bikeId) => apiCall(`/shops/by-bike/${bikeId}`),
  getById: (id) => apiCall(`/shops/${id}`),
  getCities: () => apiCall('/shops/meta/cities'),
};

