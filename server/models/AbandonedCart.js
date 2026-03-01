import mongoose from 'mongoose';

const abandonedCartSchema = new mongoose.Schema({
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
  items: [{
    bike: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bike',
    },
    name: String,
    image: String,
    price: Number,
    quantity: Number,
  }],
  cartTotal: {
    type: Number,
    default: 0,
  },
  recoveryToken: {
    type: String,
    unique: true,
    sparse: true,
  },
  status: {
    type: String,
    enum: ['abandoned', 'email_sent', 'recovered', 'expired'],
    default: 'abandoned',
  },
  emailsSent: [{
    emailType: { 
      type: String, 
      enum: ['reminder_1', 'reminder_2', 'discount_offer'] 
    },
    sentAt: { type: Date, default: Date.now },
    opened: { type: Boolean, default: false },
    clicked: { type: Boolean, default: false },
  }],
  discountOffered: {
    code: String,
    amount: Number,
    type: { type: String, enum: ['percentage', 'fixed'] },
  },
  recoveredOrderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
  },
  abandonedAt: {
    type: Date,
    default: Date.now,
  },
  lastActivityAt: {
    type: Date,
    default: Date.now,
  },
  recoveredAt: Date,
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
  },
});

// Generate recovery token
abandonedCartSchema.pre('save', function(next) {
  if (!this.recoveryToken) {
    this.recoveryToken = `RECOVER_${Date.now()}_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  }
  next();
});

// Index for efficient queries
abandonedCartSchema.index({ status: 1, abandonedAt: 1 });
abandonedCartSchema.index({ email: 1 });
abandonedCartSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('AbandonedCart', abandonedCartSchema);
