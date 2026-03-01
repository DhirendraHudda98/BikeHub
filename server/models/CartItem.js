import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  bikeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bike',
    required: true,
  },
  quantity: {
    type: Number,
    default: 1,
    min: 1,
  },
  addedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('CartItem', cartItemSchema);
