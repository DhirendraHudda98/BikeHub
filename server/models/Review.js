import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  bike: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bike',
    required: true,
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  title: {
    type: String,
    required: true,
    maxlength: 100,
  },
  comment: {
    type: String,
    required: true,
    maxlength: 1000,
  },
  helpful: {
    type: Number,
    default: 0,
  },
  verified: {
    type: Boolean,
    default: false,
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

// Prevent duplicate reviews from same user on same bike
reviewSchema.index({ user: 1, bike: 1 }, { unique: true });

// Update bike rating when review is added/modified
reviewSchema.statics.updateBikeRating = async function(bikeId) {
  const stats = await this.aggregate([
    { $match: { bike: bikeId } },
    { $group: { _id: '$bike', avgRating: { $avg: '$rating' }, numReviews: { $sum: 1 } } }
  ]);

  if (stats.length > 0) {
    await mongoose.model('Bike').findByIdAndUpdate(bikeId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      reviews: stats[0].numReviews,
    });
  }
};

reviewSchema.post('save', function() {
  this.constructor.updateBikeRating(this.bike);
});

reviewSchema.post('remove', function() {
  this.constructor.updateBikeRating(this.bike);
});

export default mongoose.model('Review', reviewSchema);
