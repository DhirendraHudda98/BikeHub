import mongoose from 'mongoose';

const flashSaleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: String,
  bikes: [{
    bike: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bike',
    },
    salePrice: Number,
    originalPrice: Number,
    discountPercent: Number,
    quantity: Number,
    soldCount: { type: Number, default: 0 },
  }],
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  bannerImage: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

flashSaleSchema.methods.isLive = function() {
  const now = new Date();
  return this.isActive && now >= this.startDate && now <= this.endDate;
};

export default mongoose.model('FlashSale', flashSaleSchema);
