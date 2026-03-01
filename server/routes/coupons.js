import express from 'express';
import Coupon from '../models/Coupon.js';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Validate coupon
router.post('/validate', authenticate, async (req, res) => {
  try {
    const { code, cartTotal } = req.body;
    
    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }
    
    const validation = coupon.isValid(req.user._id, cartTotal);
    
    if (!validation.valid) {
      return res.status(400).json({ message: validation.message });
    }
    
    const discount = coupon.calculateDiscount(cartTotal);
    
    res.json({
      valid: true,
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discount,
      newTotal: cartTotal - discount,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Apply coupon (called during checkout)
router.post('/apply', authenticate, async (req, res) => {
  try {
    const { code, cartTotal } = req.body;
    
    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }
    
    const validation = coupon.isValid(req.user._id, cartTotal);
    
    if (!validation.valid) {
      return res.status(400).json({ message: validation.message });
    }
    
    const discount = coupon.calculateDiscount(cartTotal);
    
    // Mark coupon as used
    coupon.usedCount += 1;
    coupon.usedBy.push({ user: req.user._id });
    await coupon.save();
    
    res.json({
      applied: true,
      couponId: coupon._id,
      discount,
      newTotal: cartTotal - discount,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: Get all coupons
router.get('/all', authenticate, isAdmin, async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: Create coupon
router.post('/create', authenticate, isAdmin, async (req, res) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json(coupon);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Coupon code already exists' });
    }
    res.status(500).json({ message: err.message });
  }
});

// Admin: Update coupon
router.put('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(coupon);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: Delete coupon
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ message: 'Coupon deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
