import express from 'express';
import GiftCard from '../models/GiftCard.js';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// Purchase a gift card
router.post('/purchase', authenticateToken, async (req, res) => {
  try {
    const { amount, recipientEmail, recipientName, senderName, message } = req.body;
    
    if (!amount || amount < 1000) {
      return res.status(400).json({ message: 'Minimum gift card amount is ₹1,000' });
    }
    
    const giftCard = await GiftCard.create({
      amount,
      balance: amount,
      purchasedBy: req.user._id,
      recipientEmail,
      recipientName,
      senderName: senderName || req.user.name,
      message,
    });
    
    res.status(201).json({
      message: 'Gift card purchased successfully',
      giftCard: {
        code: giftCard.code,
        amount: giftCard.amount,
        expiresAt: giftCard.expiresAt,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Check gift card balance
router.get('/check/:code', async (req, res) => {
  try {
    const giftCard = await GiftCard.findOne({ code: req.params.code.toUpperCase() });
    
    if (!giftCard) {
      return res.status(404).json({ message: 'Gift card not found' });
    }
    
    if (!giftCard.isValid()) {
      return res.status(400).json({ 
        message: 'Gift card is no longer valid',
        reason: giftCard.balance <= 0 ? 'No balance remaining' : 'Gift card has expired',
      });
    }
    
    res.json({
      code: giftCard.code,
      balance: giftCard.balance,
      originalAmount: giftCard.amount,
      expiresAt: giftCard.expiresAt,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Apply gift card to order
router.post('/apply', authenticateToken, async (req, res) => {
  try {
    const { code, orderTotal } = req.body;
    
    const giftCard = await GiftCard.findOne({ code: code.toUpperCase() });
    
    if (!giftCard || !giftCard.isValid()) {
      return res.status(400).json({ message: 'Invalid or expired gift card' });
    }
    
    const amountToApply = Math.min(giftCard.balance, orderTotal);
    
    res.json({
      code: giftCard.code,
      amountApplied: amountToApply,
      remainingBalance: giftCard.balance - amountToApply,
      newTotal: orderTotal - amountToApply,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Redeem gift card (used during checkout)
router.post('/redeem', authenticateToken, async (req, res) => {
  try {
    const { code, amount, orderId } = req.body;
    
    const giftCard = await GiftCard.findOne({ code: code.toUpperCase() });
    
    if (!giftCard || !giftCard.isValid()) {
      return res.status(400).json({ message: 'Invalid or expired gift card' });
    }
    
    if (amount > giftCard.balance) {
      return res.status(400).json({ message: 'Insufficient gift card balance' });
    }
    
    giftCard.balance -= amount;
    giftCard.usedBy.push({
      user: req.user._id,
      amount,
      orderId,
    });
    
    await giftCard.save();
    
    res.json({
      message: 'Gift card redeemed successfully',
      remainingBalance: giftCard.balance,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get user's purchased gift cards
router.get('/my-cards', authenticateToken, async (req, res) => {
  try {
    const giftCards = await GiftCard.find({ purchasedBy: req.user._id })
      .sort({ createdAt: -1 });
    
    res.json(giftCards.map(gc => ({
      code: gc.code,
      amount: gc.amount,
      balance: gc.balance,
      recipientEmail: gc.recipientEmail,
      recipientName: gc.recipientName,
      isActive: gc.isValid(),
      expiresAt: gc.expiresAt,
      createdAt: gc.createdAt,
    })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
