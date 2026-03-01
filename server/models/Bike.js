import mongoose from 'mongoose';

const bikeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: String,
  price: {
    type: Number,
    required: true,
  },
  category: {
    type: String,
    enum: ['Sports', 'Cruiser', 'Adventure', 'Naked', 'Commuter', 'Touring', 'Scrambler', 'Cafe Racer'],
    required: true,
  },
  condition: {
    type: String,
    enum: ['New', 'Old', 'Modified'],
    default: 'New',
  },
  year: {
    type: Number,
  },
  brand: String,
  engine: String,
  displacement: String,
  power: String,
  torque: String,
  mileage: String,
  fuelCapacity: String,
  seatHeight: String,
  weight: String,
  color: String,
  image: String,
  images: [String],
  inStock: {
    type: Boolean,
    default: true,
  },
  stockQuantity: {
    type: Number,
    default: 10,
  },
  rating: {
    type: Number,
    default: 4.5,
  },
  reviews: Number,
  specifications: {
    transmission: String,
    brakeType: String,
    abs: String,
  },
  frameSize: String,
  wheelSize: String,
  gears: Number,
  material: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('Bike', bikeSchema);
