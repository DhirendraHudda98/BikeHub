import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: [
    process.env.CLIENT_URL || 'http://localhost:3000',
    'http://localhost:5173', // Vite React dev server
    'http://localhost:5000',
  ],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/bikehub')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB connection error:', err));

// Routes (to be imported)
import authRoutes from './routes/auth.js';
import bikeRoutes from './routes/bikes.js';
import cartRoutes from './routes/cart.js';
import orderRoutes from './routes/orders.js';
import adminRoutes from './routes/admin.js';
import wishlistRoutes from './routes/wishlist.js';
import reviewsRoutes from './routes/reviews.js';
import contactRoutes from './routes/contact.js';
import comparisonRoutes from './routes/comparison.js';
import couponRoutes from './routes/coupons.js';
import giftcardRoutes from './routes/giftcards.js';
import loyaltyRoutes from './routes/loyalty.js';
import featuresRoutes from './routes/features.js';
import shopRoutes from './routes/shops.js';

app.use('/api/auth', authRoutes);
app.use('/api/bikes', bikeRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/comparison', comparisonRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/giftcards', giftcardRoutes);
app.use('/api/loyalty', loyaltyRoutes);
app.use('/api/features', featuresRoutes);
app.use('/api/shops', shopRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
