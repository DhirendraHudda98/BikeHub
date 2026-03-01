import mongoose from 'mongoose';

const priceDropAlertSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  bike: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bike',
    required: true,
  },
  originalPrice: {
    type: Number,
    required: true,
  },
  targetPrice: {
    type: Number,
    required: true,
  },
  alertType: {
    type: String,
    enum: ['any_drop', 'percentage', 'target_price'],
    default: 'any_drop',
  },
  percentageThreshold: {
    type: Number,
    default: 10, // Alert when price drops by this percentage
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  notificationsSent: [{
    price: Number,
    sentAt: { type: Date, default: Date.now },
  }],
  lastNotifiedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
  },
});

// Index for efficient queries
priceDropAlertSchema.index({ bike: 1, isActive: 1 });
priceDropAlertSchema.index({ email: 1, bike: 1 }, { unique: true });
priceDropAlertSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('PriceDropAlert', priceDropAlertSchema);
