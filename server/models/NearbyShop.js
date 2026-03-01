import mongoose from 'mongoose';

const nearbyShopSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  address: {
    type: String,
    required: true,
  },
  city: {
    type: String,
    required: true,
  },
  state: {
    type: String,
    required: true,
  },
  pincode: String,
  phone: {
    type: String,
    required: true,
  },
  email: String,
  whatsapp: String,
  mapUrl: String,
  openingHours: {
    type: String,
    default: '9:00 AM - 8:00 PM',
  },
  closedOn: {
    type: String,
    default: 'Sunday',
  },
  brands: [{
    type: String,
  }],
  availableBikes: [{
    bike: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bike',
    },
    inStock: {
      type: Boolean,
      default: true,
    },
    price: Number,
    condition: {
      type: String,
      enum: ['New', 'Old', 'Modified'],
      default: 'New',
    },
  }],
  rating: {
    type: Number,
    default: 4.0,
  },
  totalReviews: {
    type: Number,
    default: 0,
  },
  image: String,
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('NearbyShop', nearbyShopSchema);
