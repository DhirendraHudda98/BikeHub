import mongoose from 'mongoose';
import crypto from 'crypto';

const giftCardSchema = new mongoose.Schema({
  code: {
    type: String,
    unique: true,
    default: () => 'GC-' + crypto.randomBytes(6).toString('hex').toUpperCase(),
  },
  amount: {
    type: Number,
    required: true,
    min: 10,
  },
  balance: {
    type: Number,
    required: true,
  },
  purchasedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  recipientEmail: String,
  recipientName: String,
  senderName: String,
  message: String,
  isActive: {
    type: Boolean,
    default: true,
  },
  usedBy: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    amount: Number,
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    usedAt: { type: Date, default: Date.now },
  }],
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

giftCardSchema.methods.isValid = function() {
  return this.isActive && this.balance > 0 && new Date() < this.expiresAt;
};

export default mongoose.model('GiftCard', giftCardSchema);
