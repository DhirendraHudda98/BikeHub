import express from 'express';
import StockNotification from '../models/StockNotification.js';
import CustomerPhoto from '../models/CustomerPhoto.js';
import FlashSale from '../models/FlashSale.js';
import PriceDropAlert from '../models/PriceDropAlert.js';
import AbandonedCart from '../models/AbandonedCart.js';
import Bike from '../models/Bike.js';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// ========== STOCK NOTIFICATIONS ==========

// Subscribe to stock notification
router.post('/stock-notify', optionalAuth, async (req, res) => {
  try {
    const { email, bikeId } = req.body;
    
    const bike = await Bike.findById(bikeId);
    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }
    
    if (bike.inStock) {
      return res.status(400).json({ message: 'This bike is already in stock' });
    }
    
    const existing = await StockNotification.findOne({ email, bike: bikeId });
    if (existing) {
      return res.status(400).json({ message: 'You are already subscribed to notifications for this bike' });
    }
    
    await StockNotification.create({
      email,
      bike: bikeId,
      user: req.user?._id,
    });
    
    res.json({ message: 'You will be notified when this bike is back in stock' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Check if subscribed
router.get('/stock-notify/:bikeId', optionalAuth, async (req, res) => {
  try {
    const email = req.query.email || req.user?.email;
    if (!email) {
      return res.json({ subscribed: false });
    }
    
    const notification = await StockNotification.findOne({ 
      email, 
      bike: req.params.bikeId,
      notified: false,
    });
    
    res.json({ subscribed: !!notification });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ========== CUSTOMER PHOTOS ==========

// Upload customer photo
router.post('/photos', authenticateToken, async (req, res) => {
  try {
    const { bikeId, imageUrl, caption, orderId } = req.body;
    
    const photo = await CustomerPhoto.create({
      user: req.user._id,
      bike: bikeId,
      order: orderId,
      imageUrl,
      caption,
    });
    
    res.status(201).json(photo);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get photos for a bike
router.get('/photos/bike/:bikeId', async (req, res) => {
  try {
    const photos = await CustomerPhoto.find({ 
      bike: req.params.bikeId,
      isApproved: true,
    })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(20);
    
    res.json(photos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Like a photo
router.post('/photos/:photoId/like', authenticateToken, async (req, res) => {
  try {
    const photo = await CustomerPhoto.findById(req.params.photoId);
    
    if (!photo) {
      return res.status(404).json({ message: 'Photo not found' });
    }
    
    if (photo.likedBy.includes(req.user._id)) {
      photo.likedBy.pull(req.user._id);
      photo.likes = Math.max(0, photo.likes - 1);
    } else {
      photo.likedBy.push(req.user._id);
      photo.likes += 1;
    }
    
    await photo.save();
    res.json({ likes: photo.likes, liked: photo.likedBy.includes(req.user._id) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get user's photos
router.get('/photos/my', authenticateToken, async (req, res) => {
  try {
    const photos = await CustomerPhoto.find({ user: req.user._id })
      .populate('bike', 'name image')
      .sort({ createdAt: -1 });
    
    res.json(photos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ========== FLASH SALES ==========

// Get active flash sales
router.get('/flash-sales', async (req, res) => {
  try {
    const now = new Date();
    const sales = await FlashSale.find({
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
    }).populate('bikes.bike', 'name image category brand');
    
    res.json(sales);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get upcoming flash sales
router.get('/flash-sales/upcoming', async (req, res) => {
  try {
    const now = new Date();
    const sales = await FlashSale.find({
      isActive: true,
      startDate: { $gt: now },
    })
      .populate('bikes.bike', 'name image')
      .sort({ startDate: 1 })
      .limit(5);
    
    res.json(sales);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get similar bikes
router.get('/similar/:bikeId', async (req, res) => {
  try {
    const bike = await Bike.findById(req.params.bikeId);
    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }
    
    // Find bikes in same category with similar price range
    const priceRange = bike.price * 0.3;
    const similar = await Bike.find({
      _id: { $ne: bike._id },
      $or: [
        { category: bike.category },
        { brand: bike.brand },
        { price: { $gte: bike.price - priceRange, $lte: bike.price + priceRange } },
      ],
    })
      .limit(6)
      .select('name image price category brand rating');
    
    res.json(similar);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get recommended bikes (based on category popularity)
router.get('/recommendations', optionalAuth, async (req, res) => {
  try {
    // Get top rated bikes from each category
    const recommendations = await Bike.aggregate([
      { $match: { inStock: true } },
      { $sort: { rating: -1, reviews: -1 } },
      { $group: {
        _id: '$category',
        bikes: { $push: { 
          _id: '$_id', 
          name: '$name', 
          image: '$image', 
          price: '$price', 
          rating: '$rating',
          brand: '$brand',
        }},
      }},
      { $project: {
        category: '$_id',
        bikes: { $slice: ['$bikes', 3] },
      }},
    ]);
    
    res.json(recommendations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ========== PRICE DROP ALERTS ==========

// Subscribe to price drop alert
router.post('/price-alerts', optionalAuth, async (req, res) => {
  try {
    const { email, bikeId, targetPrice, alertType, percentageThreshold } = req.body;
    
    const bike = await Bike.findById(bikeId);
    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }
    
    // Check if already subscribed
    const existing = await PriceDropAlert.findOne({ email, bike: bikeId, isActive: true });
    if (existing) {
      // Update existing alert
      existing.targetPrice = targetPrice || bike.price * 0.9;
      existing.alertType = alertType || 'any_drop';
      existing.percentageThreshold = percentageThreshold || 10;
      await existing.save();
      return res.json({ message: 'Price alert updated successfully', alert: existing });
    }
    
    const alert = await PriceDropAlert.create({
      email,
      user: req.user?._id,
      bike: bikeId,
      originalPrice: bike.price,
      targetPrice: targetPrice || bike.price * 0.9,
      alertType: alertType || 'any_drop',
      percentageThreshold: percentageThreshold || 10,
    });
    
    res.status(201).json({ 
      message: 'You will be notified when the price drops',
      alert,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'You already have an alert for this bike' });
    }
    res.status(500).json({ message: err.message });
  }
});

// Get user's price alerts
router.get('/price-alerts', authenticateToken, async (req, res) => {
  try {
    const alerts = await PriceDropAlert.find({ 
      $or: [{ user: req.user._id }, { email: req.user.email }],
      isActive: true,
    })
      .populate('bike', 'name image price')
      .sort({ createdAt: -1 });
    
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Check if subscribed to price alert
router.get('/price-alerts/:bikeId', optionalAuth, async (req, res) => {
  try {
    const email = req.query.email || req.user?.email;
    if (!email) {
      return res.json({ subscribed: false });
    }
    
    const alert = await PriceDropAlert.findOne({ 
      email, 
      bike: req.params.bikeId,
      isActive: true,
    });
    
    res.json({ subscribed: !!alert, alert });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete price alert
router.delete('/price-alerts/:alertId', authenticateToken, async (req, res) => {
  try {
    const alert = await PriceDropAlert.findOneAndUpdate(
      { 
        _id: req.params.alertId,
        $or: [{ user: req.user._id }, { email: req.user.email }],
      },
      { isActive: false },
      { new: true }
    );
    
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }
    
    res.json({ message: 'Price alert removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ========== ABANDONED CART ==========

// Track abandoned cart
router.post('/abandoned-cart', optionalAuth, async (req, res) => {
  try {
    const { email, items, cartTotal } = req.body;
    
    if (!email || !items || items.length === 0) {
      return res.status(400).json({ message: 'Email and cart items are required' });
    }
    
    // Update or create abandoned cart
    const abandonedCart = await AbandonedCart.findOneAndUpdate(
      { email, status: 'abandoned' },
      {
        email,
        user: req.user?._id,
        items,
        cartTotal,
        lastActivityAt: new Date(),
      },
      { upsert: true, new: true }
    );
    
    res.json({ message: 'Cart tracked', cartId: abandonedCart._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Recover cart by token
router.get('/abandoned-cart/recover/:token', async (req, res) => {
  try {
    const cart = await AbandonedCart.findOne({ 
      recoveryToken: req.params.token,
      status: { $ne: 'recovered' },
    }).populate('items.bike', 'name image price inStock');
    
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found or already recovered' });
    }
    
    // Mark email as clicked
    if (cart.emailsSent.length > 0) {
      cart.emailsSent[cart.emailsSent.length - 1].clicked = true;
      await cart.save();
    }
    
    res.json({ 
      items: cart.items,
      discount: cart.discountOffered,
      recoveryToken: cart.recoveryToken,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark cart as recovered
router.post('/abandoned-cart/recovered', authenticateToken, async (req, res) => {
  try {
    const { recoveryToken, orderId } = req.body;
    
    await AbandonedCart.findOneAndUpdate(
      { recoveryToken },
      { 
        status: 'recovered',
        recoveredAt: new Date(),
        recoveredOrderId: orderId,
      }
    );
    
    res.json({ message: 'Cart marked as recovered' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get abandoned cart stats (admin)
router.get('/abandoned-cart/stats', authenticateToken, async (req, res) => {
  try {
    const stats = await AbandonedCart.aggregate([
      {
        $facet: {
          total: [{ $count: 'count' }],
          byStatus: [
            { $group: { _id: '$status', count: { $sum: 1 }, totalValue: { $sum: '$cartTotal' } } }
          ],
          recoveryRate: [
            { $match: { status: { $in: ['recovered', 'email_sent'] } } },
            { $group: { 
              _id: '$status',
              count: { $sum: 1 },
            }},
          ],
          recentAbandoned: [
            { $match: { status: 'abandoned' } },
            { $sort: { abandonedAt: -1 } },
            { $limit: 10 },
            { $project: { email: 1, cartTotal: 1, items: 1, abandonedAt: 1 } },
          ],
        }
      }
    ]);
    
    res.json(stats[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
