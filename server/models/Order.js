import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  items: [
    {
      bike: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Bike',
      },
      name: String,
      image: String,
      quantity: Number,
      price: Number,
    },
  ],
  totalPrice: {
    type: Number,
    required: true,
  },
  discount: {
    type: Number,
    default: 0,
  },
  couponCode: String,
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'out-for-delivery', 'delivered', 'cancelled', 'returned'],
    default: 'pending',
  },
  shippingAddress: {
    name: String,
    phone: String,
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: String,
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'paypal', 'cod'],
    default: 'card',
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending',
  },
  trackingNumber: String,
  carrier: String,
  estimatedDelivery: Date,
  timeline: [{
    status: String,
    message: String,
    timestamp: { type: Date, default: Date.now },
    location: String,
  }],
  notes: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Add timeline entry when status changes
orderSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    const statusMessages = {
      'pending': 'Order placed',
      'confirmed': 'Order confirmed',
      'processing': 'Order is being processed',
      'shipped': 'Order has been shipped',
      'out-for-delivery': 'Order is out for delivery',
      'delivered': 'Order delivered',
      'cancelled': 'Order cancelled',
      'returned': 'Order returned',
    };
    this.timeline.push({
      status: this.status,
      message: statusMessages[this.status] || `Status changed to ${this.status}`,
      timestamp: new Date(),
    });
    this.updatedAt = new Date();
  }
  next();
});

export default mongoose.model('Order', orderSchema);
