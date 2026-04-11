const bikeCategories = ['Sports', 'Cruiser', 'Adventure', 'Naked', 'Commuter', 'Touring', 'Scrambler', 'Cafe Racer'];
const orderStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'out-for-delivery', 'delivered', 'cancelled', 'returned'];
const paymentMethods = ['card', 'paypal', 'cod'];

const isEmail = (value) => typeof value === 'string' && /^\S+@\S+\.\S+$/.test(value.trim());

const respondBadRequest = (res, message) => res.status(400).json({ message });

export const validateRegister = (req, res, next) => {
  const { name, email, password, confirmPassword } = req.body;

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return respondBadRequest(res, 'Name must be at least 2 characters');
  }

  if (!isEmail(email)) {
    return respondBadRequest(res, 'Please provide a valid email');
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    return respondBadRequest(res, 'Password must be at least 6 characters');
  }

  if (password !== confirmPassword) {
    return respondBadRequest(res, 'Passwords do not match');
  }

  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!isEmail(email)) {
    return respondBadRequest(res, 'Please provide a valid email');
  }

  if (!password || typeof password !== 'string') {
    return respondBadRequest(res, 'Password is required');
  }

  next();
};

export const validateProfileUpdate = (req, res, next) => {
  const { name, phone, address } = req.body;

  if (name !== undefined && (typeof name !== 'string' || name.trim().length < 2)) {
    return respondBadRequest(res, 'Name must be at least 2 characters');
  }

  if (phone !== undefined && (typeof phone !== 'string' || phone.trim().length < 7)) {
    return respondBadRequest(res, 'Phone must be at least 7 characters');
  }

  if (address !== undefined && (typeof address !== 'object' || Array.isArray(address))) {
    return respondBadRequest(res, 'Address must be an object');
  }

  next();
};

export const validateChangePassword = (req, res, next) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  if (!currentPassword || !newPassword || !confirmPassword) {
    return respondBadRequest(res, 'All fields are required');
  }

  if (typeof newPassword !== 'string' || newPassword.length < 6) {
    return respondBadRequest(res, 'Password must be at least 6 characters');
  }

  if (newPassword !== confirmPassword) {
    return respondBadRequest(res, 'New passwords do not match');
  }

  next();
};

export const validateCreateOrder = (req, res, next) => {
  const { shippingAddress, paymentMethod, couponCode } = req.body;

  if (!shippingAddress || typeof shippingAddress !== 'object') {
    return respondBadRequest(res, 'Shipping address is required');
  }

  const requiredAddressFields = ['name', 'phone', 'street', 'city', 'state', 'postalCode', 'country'];
  const missingAddressField = requiredAddressFields.find((field) => {
    const value = shippingAddress[field];
    return !value || typeof value !== 'string' || value.trim().length === 0;
  });

  if (missingAddressField) {
    return respondBadRequest(res, `Shipping address field is required: ${missingAddressField}`);
  }

  if (!paymentMethods.includes(paymentMethod)) {
    return respondBadRequest(res, 'Invalid payment method');
  }

  if (couponCode !== undefined && (typeof couponCode !== 'string' || couponCode.trim().length < 2)) {
    return respondBadRequest(res, 'Coupon code is invalid');
  }

  next();
};

export const validateAdminBikePayload = (req, res, next) => {
  const { name, price, category, stockQuantity } = req.body;

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return respondBadRequest(res, 'Bike name must be at least 2 characters');
  }

  if (typeof price !== 'number' || Number.isNaN(price) || price <= 0) {
    return respondBadRequest(res, 'Price must be a positive number');
  }

  if (!bikeCategories.includes(category)) {
    return respondBadRequest(res, 'Invalid bike category');
  }

  if (stockQuantity !== undefined && (!Number.isInteger(stockQuantity) || stockQuantity < 0)) {
    return respondBadRequest(res, 'Stock quantity must be a non-negative integer');
  }

  next();
};

export const validateAdminUserUpdate = (req, res, next) => {
  const { isAdmin } = req.body;

  if (typeof isAdmin !== 'boolean') {
    return respondBadRequest(res, 'isAdmin must be a boolean');
  }

  next();
};

export const validateAdminOrderStatusUpdate = (req, res, next) => {
  const { status } = req.body;

  if (!orderStatuses.includes(status)) {
    return respondBadRequest(res, 'Invalid order status');
  }

  next();
};