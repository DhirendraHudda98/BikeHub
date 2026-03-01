import express from 'express';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// Get bike reviews
router.get('/bike/:bikeId', async (req, res) => {
  try {
    const { sort = 'newest', page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;
    
    let sortOption = { createdAt: -1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };
    if (sort === 'highest') sortOption = { rating: -1 };
    if (sort === 'lowest') sortOption = { rating: 1 };
    if (sort === 'helpful') sortOption = { helpful: -1 };
    
    const reviews = await Review.find({ bike: req.params.bikeId })
      .populate('user', 'name')
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Review.countDocuments({ bike: req.params.bikeId });
    
    // Get rating distribution
    const distribution = await Review.aggregate([
      { $match: { bike: require('mongoose').Types.ObjectId(req.params.bikeId) } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
    ]);
    
    const ratingDist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    distribution.forEach(d => { ratingDist[d._id] = d.count; });
    
    res.json({ 
      reviews, 
      total, 
      pages: Math.ceil(total / limit),
      distribution: ratingDist,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add review (authenticated)
router.post('/bike/:bikeId', authenticateToken, async (req, res) => {
  try {
    const { rating, title, comment } = req.body;
    
    // Check if user already reviewed
    const existing = await Review.findOne({ user: req.user._id, bike: req.params.bikeId });
    if (existing) {
      return res.status(400).json({ message: 'You have already reviewed this bike' });
    }
    
    // Check if user has purchased this bike (verified review)
    const hasPurchased = await Order.findOne({
      user: req.user._id,
      'items.bike': req.params.bikeId,
      status: 'delivered',
    });
    
    const review = await Review.create({
      user: req.user._id,
      bike: req.params.bikeId,
      rating,
      title,
      comment,
      verified: !!hasPurchased,
    });
    
    await review.populate('user', 'name');
    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark review helpful
router.post('/:reviewId/helpful', optionalAuth, async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.reviewId,
      { $inc: { helpful: 1 } },
      { new: true }
    );
    res.json({ helpful: review.helpful });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get user's reviews
router.get('/my-reviews', authenticateToken, async (req, res) => {
  try {
    const reviews = await Review.find({ user: req.user._id })
      .populate('bike', 'name image')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update review
router.put('/:reviewId', authenticateToken, async (req, res) => {
  try {
    const { rating, title, comment } = req.body;
    const review = await Review.findOne({ _id: req.params.reviewId, user: req.user._id });
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    review.rating = rating;
    review.title = title;
    review.comment = comment;
    review.updatedAt = new Date();
    await review.save();
    
    res.json(review);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete review
router.delete('/:reviewId', authenticateToken, async (req, res) => {
  try {
    const review = await Review.findOneAndDelete({ 
      _id: req.params.reviewId, 
      user: req.user._id 
    });
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    res.json({ message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
