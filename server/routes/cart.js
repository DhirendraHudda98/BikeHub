import express from 'express';
import CartItem from '../models/CartItem.js';
import Bike from '../models/Bike.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get user cart
router.get('/', authenticate, async (req, res) => {
  try {
    const cartItems = await CartItem.find({ userId: req.userId })
      .populate('bikeId');
    
    const cartWithTotals = cartItems.map(item => ({
      ...item.toObject(),
      subtotal: item.quantity * item.bikeId.price,
    }));

    const total = cartWithTotals.reduce((sum, item) => sum + item.subtotal, 0);

    res.json({
      items: cartWithTotals,
      total,
      itemCount: cartItems.length,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch cart', error: error.message });
  }
});

// Add to cart
router.post('/add', authenticate, async (req, res) => {
  try {
    const { bikeId, quantity } = req.body;

    const bike = await Bike.findById(bikeId);
    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }

    let cartItem = await CartItem.findOne({ userId: req.userId, bikeId });

    if (cartItem) {
      cartItem.quantity += quantity;
      await cartItem.save();
    } else {
      cartItem = new CartItem({
        userId: req.userId,
        bikeId,
        quantity,
      });
      await cartItem.save();
    }

    const populatedItem = await cartItem.populate('bikeId');
    res.json({
      message: 'Item added to cart',
      cartItem: populatedItem,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add to cart', error: error.message });
  }
});

// Update cart item quantity
router.put('/update/:cartItemId', authenticate, async (req, res) => {
  try {
    const { quantity } = req.body;

    if (quantity <= 0) {
      await CartItem.findByIdAndDelete(req.params.cartItemId);
      return res.json({ message: 'Item removed from cart' });
    }

    const cartItem = await CartItem.findByIdAndUpdate(
      req.params.cartItemId,
      { quantity },
      { new: true }
    ).populate('bikeId');

    res.json({
      message: 'Cart updated',
      cartItem,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update cart', error: error.message });
  }
});

// Remove from cart
router.delete('/remove/:cartItemId', authenticate, async (req, res) => {
  try {
    await CartItem.findByIdAndDelete(req.params.cartItemId);
    res.json({ message: 'Item removed from cart' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to remove from cart', error: error.message });
  }
});

// Clear cart
router.delete('/clear', authenticate, async (req, res) => {
  try {
    await CartItem.deleteMany({ userId: req.userId });
    res.json({ message: 'Cart cleared' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to clear cart', error: error.message });
  }
});

export default router;
