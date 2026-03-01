import express from 'express';
import NearbyShop from '../models/NearbyShop.js';

const router = express.Router();

// Get all shops (with optional city / brand filter)
router.get('/', async (req, res) => {
  try {
    const { city, brand, search } = req.query;
    let filter = { isActive: true };

    if (city) {
      filter.city = { $regex: city, $options: 'i' };
    }
    if (brand) {
      filter.brands = { $in: [new RegExp(brand, 'i')] };
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
      ];
    }

    const shops = await NearbyShop.find(filter)
      .populate('availableBikes.bike', 'name brand price image category condition')
      .sort({ rating: -1 });
    res.json(shops);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch shops', error: error.message });
  }
});

// Get shops that have a specific bike
router.get('/by-bike/:bikeId', async (req, res) => {
  try {
    const shops = await NearbyShop.find({
      isActive: true,
      'availableBikes.bike': req.params.bikeId,
    })
      .populate('availableBikes.bike', 'name brand price image category condition')
      .sort({ rating: -1 });

    // Filter availableBikes to only show the requested bike's info
    const result = shops.map(shop => {
      const shopObj = shop.toObject();
      const bikeInfo = shopObj.availableBikes.find(
        ab => ab.bike && ab.bike._id.toString() === req.params.bikeId
      );
      return {
        ...shopObj,
        bikeAvailability: bikeInfo || null,
      };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch shops for this bike', error: error.message });
  }
});

// Get single shop details
router.get('/:id', async (req, res) => {
  try {
    const shop = await NearbyShop.findById(req.params.id)
      .populate('availableBikes.bike', 'name brand price image category condition');
    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }
    res.json(shop);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch shop', error: error.message });
  }
});

// Get all cities that have shops
router.get('/meta/cities', async (req, res) => {
  try {
    const cities = await NearbyShop.distinct('city', { isActive: true });
    res.json(cities);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch cities', error: error.message });
  }
});

export default router;
