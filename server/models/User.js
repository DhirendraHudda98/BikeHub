import mongoose from 'mongoose';
import crypto from 'crypto';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  phone: String,
  address: {
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: String,
  },
  isAdmin: {
    type: Boolean,
    default: false,
  },
  // Loyalty Points System
  loyaltyPoints: {
    type: Number,
    default: 0,
  },
  totalPointsEarned: {
    type: Number,
    default: 0,
  },
  pointsHistory: [{
    points: Number,
    type: { type: String, enum: ['earned', 'redeemed', 'expired', 'bonus'] },
    description: String,
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    createdAt: { type: Date, default: Date.now },
  }],
  // Referral System
  referralCode: {
    type: String,
    unique: true,
    default: () => crypto.randomBytes(4).toString('hex').toUpperCase(),
  },
  referredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  referrals: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rewardGiven: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  }],
  referralRewardsEarned: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Methods for loyalty points
userSchema.methods.addPoints = function(points, description, orderId = null) {
  this.loyaltyPoints += points;
  this.totalPointsEarned += points;
  this.pointsHistory.push({
    points,
    type: 'earned',
    description,
    orderId,
  });
  return this.save();
};

userSchema.methods.redeemPoints = function(points, description, orderId = null) {
  if (this.loyaltyPoints < points) {
    throw new Error('Insufficient points');
  }
  this.loyaltyPoints -= points;
  this.pointsHistory.push({
    points: -points,
    type: 'redeemed',
    description,
    orderId,
  });
  return this.save();
};

export default mongoose.model('User', userSchema);
