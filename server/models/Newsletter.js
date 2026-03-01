import mongoose from 'mongoose';

const newsletterSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
  },
  name: String,
  isSubscribed: {
    type: Boolean,
    default: true,
  },
  subscribedAt: {
    type: Date,
    default: Date.now,
  },
  unsubscribedAt: Date,
  preferences: {
    newArrivals: { type: Boolean, default: true },
    promotions: { type: Boolean, default: true },
    news: { type: Boolean, default: true },
  },
});

export default mongoose.model('Newsletter', newsletterSchema);
