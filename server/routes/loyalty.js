import express from 'express';
import User from '../models/User.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Points per dollar spent
const POINTS_PER_DOLLAR = 10;
// Points needed per dollar redemption
const POINTS_TO_DOLLAR = 100;
// Referral bonus points
const REFERRAL_BONUS = 500;

// Get user's loyalty info
router.get('/my-points', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('loyaltyPoints totalPointsEarned pointsHistory');
    
    res.json({
      currentPoints: user.loyaltyPoints,
      totalEarned: user.totalPointsEarned,
      dollarValue: (user.loyaltyPoints / POINTS_TO_DOLLAR).toFixed(2),
      history: user.pointsHistory.slice(-20).reverse(),
      pointsPerDollar: POINTS_PER_DOLLAR,
      redemptionRate: POINTS_TO_DOLLAR,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Calculate points for a purchase
router.post('/calculate', authenticateToken, async (req, res) => {
  try {
    const { orderTotal } = req.body;
    const pointsToEarn = Math.floor(orderTotal * POINTS_PER_DOLLAR);
    
    res.json({
      orderTotal,
      pointsToEarn,
      dollarEquivalent: (pointsToEarn / POINTS_TO_DOLLAR).toFixed(2),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Redeem points
router.post('/redeem', authenticateToken, async (req, res) => {
  try {
    const { points } = req.body;
    const user = await User.findById(req.user._id);
    
    if (points > user.loyaltyPoints) {
      return res.status(400).json({ message: 'Insufficient points' });
    }
    
    if (points < POINTS_TO_DOLLAR) {
      return res.status(400).json({ message: `Minimum ${POINTS_TO_DOLLAR} points required for redemption` });
    }
    
    const dollarValue = points / POINTS_TO_DOLLAR;
    
    await user.redeemPoints(points, `Redeemed ${points} points for $${dollarValue} discount`);
    
    res.json({
      pointsRedeemed: points,
      dollarValue,
      remainingPoints: user.loyaltyPoints,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get referral info
router.get('/referral', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('referrals.user', 'name createdAt');
    
    res.json({
      referralCode: user.referralCode,
      referralLink: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/signup?ref=${user.referralCode}`,
      totalReferrals: user.referrals.length,
      rewardsEarned: user.referralRewardsEarned,
      referralBonus: REFERRAL_BONUS,
      referrals: user.referrals.map(r => ({
        name: r.user?.name || 'Unknown',
        joinedAt: r.createdAt,
        rewardGiven: r.rewardGiven,
      })),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Apply referral code during signup (called from auth route)
router.post('/apply-referral', async (req, res) => {
  try {
    const { referralCode, newUserId } = req.body;
    
    const referrer = await User.findOne({ referralCode: referralCode.toUpperCase() });
    
    if (!referrer) {
      return res.status(404).json({ message: 'Invalid referral code' });
    }
    
    const newUser = await User.findById(newUserId);
    
    if (!newUser || newUser.referredBy) {
      return res.status(400).json({ message: 'Invalid operation' });
    }
    
    // Link the referral
    newUser.referredBy = referrer._id;
    await newUser.save();
    
    // Add referral to referrer
    referrer.referrals.push({ user: newUser._id });
    await referrer.save();
    
    // Give bonus points to new user
    await newUser.addPoints(REFERRAL_BONUS / 2, 'Welcome bonus for using referral code');
    
    res.json({ message: 'Referral applied successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Award referral bonus after first purchase
router.post('/award-referral-bonus', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('referredBy');
    
    if (!user.referredBy) {
      return res.json({ message: 'No referrer found' });
    }
    
    // Check if bonus already given
    const referrer = await User.findById(user.referredBy._id);
    const referralEntry = referrer.referrals.find(r => r.user.toString() === user._id.toString());
    
    if (referralEntry && !referralEntry.rewardGiven) {
      // Give bonus to referrer
      await referrer.addPoints(REFERRAL_BONUS, `Referral bonus for ${user.name}'s first purchase`);
      referralEntry.rewardGiven = true;
      referrer.referralRewardsEarned += REFERRAL_BONUS;
      await referrer.save();
      
      res.json({ message: 'Referral bonus awarded' });
    } else {
      res.json({ message: 'Bonus already awarded or not applicable' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
