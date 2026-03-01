import express from 'express';
import Bike from '../models/Bike.js';

const router = express.Router();

// Get comparison data for bikes
router.post('/bikes', async (req, res) => {
  try {
    const { bikeIds } = req.body;

    if (!Array.isArray(bikeIds) || bikeIds.length === 0) {
      return res.status(400).json({ message: 'Invalid bike IDs' });
    }

    if (bikeIds.length > 4) {
      return res.status(400).json({ message: 'Maximum 4 bikes can be compared' });
    }

    const bikes = await Bike.find({ _id: { $in: bikeIds } });
    res.json({ bikes });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get available comparison specs
router.get('/specs', async (req, res) => {
  try {
    const specs = [
      { key: 'price', label: 'Price', format: 'currency' },
      { key: 'brand', label: 'Brand' },
      { key: 'category', label: 'Category' },
      { key: 'frameSize', label: 'Frame Size' },
      { key: 'wheelSize', label: 'Wheel Size' },
      { key: 'gears', label: 'Gears' },
      { key: 'material', label: 'Material' },
      { key: 'weight', label: 'Weight' },
      { key: 'color', label: 'Color' },
      { key: 'rating', label: 'Rating', format: 'rating' },
      { key: 'inStock', label: 'Availability', format: 'boolean' },
    ];
    res.json({ specs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
