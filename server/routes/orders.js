import express from 'express';
import Order from '../models/Order.js';
import CartItem from '../models/CartItem.js';
import Bike from '../models/Bike.js';
import Coupon from '../models/Coupon.js';
import { authenticate, isAdmin } from '../middleware/auth.js';
import {
  validateCreateOrder,
  validateAdminOrderStatusUpdate,
} from '../middleware/validation.js';

const router = express.Router();

// Create order
router.post('/create', authenticate, validateCreateOrder, async (req, res) => {
  try {
    const { shippingAddress, paymentMethod, couponCode } = req.body;

    const cartItems = await CartItem.find({ userId: req.userId })
      .populate('bikeId');

    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const items = cartItems.map(item => ({
      bike: item.bikeId._id,
      name: item.bikeId.name,
      image: item.bikeId.image,
      quantity: item.quantity,
      price: item.bikeId.price,
    }));

    let totalPrice = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let discount = 0;

    // Apply coupon if provided
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
      if (coupon) {
        const validation = coupon.isValid(req.userId, totalPrice);
        if (validation.valid) {
          discount = coupon.calculateDiscount(totalPrice);
          coupon.usedCount += 1;
          coupon.usedBy.push({ user: req.userId });
          await coupon.save();
        }
      }
    }

    // Calculate estimated delivery (5-7 business days)
    const estimatedDelivery = new Date();
    estimatedDelivery.setDate(estimatedDelivery.getDate() + 7);

    const order = new Order({
      user: req.userId,
      items,
      totalPrice: totalPrice - discount,
      discount,
      couponCode,
      shippingAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'completed',
      estimatedDelivery,
      timeline: [{
        status: 'pending',
        message: 'Order placed successfully',
        timestamp: new Date(),
      }],
    });

    await order.save();

    // Clear cart after order
    await CartItem.deleteMany({ userId: req.userId });

    // Update bike stock
    for (const item of items) {
      await Bike.findByIdAndUpdate(item.bike, {
        $inc: { stockQuantity: -item.quantity },
      });
    }

    res.status(201).json({
      message: 'Order created successfully',
      order,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create order' });
  }
});

// Get user orders
router.get('/', authenticate, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.userId })
      .populate('items.bike')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
});

// Get order details
router.get('/:orderId', authenticate, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId)
      .populate('items.bike')
      .populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.user._id.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch order' });
  }
});

// Reorder - add items from previous order to cart
router.post('/:orderId/reorder', authenticate, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    
    if (!order || order.user.toString() !== req.userId.toString()) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Add items to cart
    for (const item of order.items) {
      const bike = await Bike.findById(item.bike);
      if (bike && bike.inStock) {
        await CartItem.findOneAndUpdate(
          { userId: req.userId, bikeId: item.bike },
          { $inc: { quantity: item.quantity } },
          { upsert: true }
        );
      }
    }

    res.json({ message: 'Items added to cart' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to reorder' });
  }
});

// Cancel order
router.post('/:orderId/cancel', authenticate, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    
    if (!order || order.user.toString() !== req.userId.toString()) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ message: 'Cannot cancel order at this stage' });
    }

    order.status = 'cancelled';
    await order.save();

    // Restore bike stock
    for (const item of order.items) {
      await Bike.findByIdAndUpdate(item.bike, {
        $inc: { stockQuantity: item.quantity },
      });
    }

    res.json({ message: 'Order cancelled', order });
  } catch (error) {
    res.status(500).json({ message: 'Failed to cancel order' });
  }
});

// Update order status (for admins)
router.put('/:orderId/status', authenticate, isAdmin, validateAdminOrderStatusUpdate, async (req, res) => {
  try {
    const { status, trackingNumber, carrier } = req.body;

    const update = { status, updatedAt: new Date() };
    if (trackingNumber) update.trackingNumber = trackingNumber;
    if (carrier) update.carrier = carrier;

    const order = await Order.findByIdAndUpdate(
      req.params.orderId,
      update,
      { new: true }
    );

    res.json({
      message: 'Order status updated',
      order,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update order' });
  }
});

export default router;
