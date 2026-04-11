import express from 'express';
import Bike from '../models/Bike.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import { authenticate, isAdmin } from '../middleware/auth.js';
import {
  validateAdminBikePayload,
  validateAdminUserUpdate,
  validateAdminOrderStatusUpdate,
} from '../middleware/validation.js';

const router = express.Router();

// Add bike (admin only)
router.post('/bikes/add', authenticate, isAdmin, validateAdminBikePayload, async (req, res) => {
  try {
    const newBike = new Bike(req.body);
    await newBike.save();
    res.status(201).json({
      message: 'Bike added successfully',
      bike: newBike,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add bike' });
  }
});

// Update bike (admin only)
router.put('/bikes/:bikeId', authenticate, isAdmin, validateAdminBikePayload, async (req, res) => {
  try {
    const bike = await Bike.findByIdAndUpdate(
      req.params.bikeId,
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );

    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }

    res.json({
      message: 'Bike updated successfully',
      bike,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update bike' });
  }
});

// Delete bike (admin only)
router.delete('/bikes/:bikeId', authenticate, isAdmin, async (req, res) => {
  try {
    const bike = await Bike.findByIdAndDelete(req.params.bikeId);

    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }

    res.json({ message: 'Bike deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete bike' });
  }
});

// Get all orders (admin only)
router.get('/orders', authenticate, isAdmin, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('items.bike')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
});

// Get dashboard stats (admin only)
router.get('/stats', authenticate, isAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalBikes = await Bike.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalRevenue = await Order.aggregate([
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);

    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    // Orders by status for pie chart
    const ordersByStatus = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Revenue last 7 days for bar chart
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const revenueByDay = await Order.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$totalPrice' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Sales by category
    const salesByCategory = await Order.aggregate([
      { $unwind: '$items' },
      { $lookup: { from: 'bikes', localField: 'items.bike', foreignField: '_id', as: 'bike' } },
      { $unwind: '$bike' },
      {
        $group: {
          _id: '$bike.category',
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          count: { $sum: '$items.quantity' }
        }
      },
      { $sort: { revenue: -1 } }
    ]);

    res.json({
      totalUsers,
      totalBikes,
      totalOrders,
      totalRevenue: totalRevenue[0]?.total || 0,
      recentOrders,
      ordersByStatus,
      revenueByDay,
      salesByCategory,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
});

// Get all users (admin only)
router.get('/users', authenticate, isAdmin, async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

// Update user (admin only)
router.put('/users/:userId', authenticate, isAdmin, validateAdminUserUpdate, async (req, res) => {
  try {
    const { isAdmin: makeAdmin } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { isAdmin: makeAdmin, updatedAt: new Date() },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update user' });
  }
});

// Update order status (admin only)
router.put('/orders/:orderId/status', authenticate, isAdmin, validateAdminOrderStatusUpdate, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.orderId,
      { status, updatedAt: new Date() },
      { new: true }
    ).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ message: 'Order status updated', order });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update order status' });
  }
});

export default router;
