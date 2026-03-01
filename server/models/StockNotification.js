import mongoose from 'mongoose';

const stockNotificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
  },
  bike: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bike',
    required: true,
  },
  notified: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Prevent duplicate notifications
stockNotificationSchema.index({ email: 1, bike: 1 }, { unique: true });

export default mongoose.model('StockNotification', stockNotificationSchema);
