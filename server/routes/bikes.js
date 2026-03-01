import express from 'express';
import Bike from '../models/Bike.js';

const router = express.Router();

// Get all bikes
router.get('/', async (req, res) => {
  try {
    const { category, brand, minPrice, maxPrice, sort, search, condition } = req.query;
    let filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (category) {
      filter.category = category;
    }
    if (brand) {
      filter.brand = brand;
    }
    if (condition) {
      filter.condition = condition;
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseInt(minPrice);
      if (maxPrice) filter.price.$lte = parseInt(maxPrice);
    }

    let sortOption = {};
    if (sort === 'price-low') sortOption.price = 1;
    if (sort === 'price-high') sortOption.price = -1;
    if (sort === 'newest') sortOption.createdAt = -1;
    if (sort === 'rating') sortOption.rating = -1;

    const bikes = await Bike.find(filter).sort(sortOption);
    res.json(bikes);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch bikes', error: error.message });
  }
});

// Get single bike
router.get('/:id', async (req, res) => {
  try {
    const bike = await Bike.findById(req.params.id);
    if (!bike) {
      return res.status(404).json({ message: 'Bike not found' });
    }
    res.json(bike);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch bike', error: error.message });
  }
});

// Get bike categories
router.get('/categories/all', async (req, res) => {
  try {
    const categories = await Bike.distinct('category');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch categories', error: error.message });
  }
});

// Get bike brands
router.get('/brands/all', async (req, res) => {
  try {
    const brands = await Bike.distinct('brand');
    res.json(brands);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch brands', error: error.message });
  }
});

export default router;
