import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Coupon from '../models/Coupon.js';

dotenv.config({ path: './.env' });

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/bikehub';

async function run() {
  await mongoose.connect(uri);

  const now = new Date();
  const validUntil = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 90);

  const coupons = [
    {
      code: 'WELCOME10',
      description: '10% off for first-time checkout',
      discountType: 'percentage',
      discountValue: 10,
      minimumPurchase: 20000,
      maximumDiscount: 15000,
      usageLimit: 1000,
      userLimit: 1,
      validFrom: now,
      validUntil,
      isActive: true,
    },
    {
      code: 'RIDE5K',
      description: 'Flat Rs 5,000 off on premium bikes',
      discountType: 'fixed',
      discountValue: 5000,
      minimumPurchase: 20000,
      usageLimit: 500,
      userLimit: 1,
      validFrom: now,
      validUntil,
      isActive: true,
    },
    {
      code: 'FESTIVE15',
      description: '15% festive offer up to Rs 25,000',
      discountType: 'percentage',
      discountValue: 15,
      minimumPurchase: 20000,
      maximumDiscount: 25000,
      usageLimit: 300,
      userLimit: 1,
      validFrom: now,
      validUntil,
      isActive: true,
    },
  ];

  for (const coupon of coupons) {
    await Coupon.findOneAndUpdate(
      { code: coupon.code },
      { $set: coupon },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  console.log('Coupons upserted:', coupons.map((c) => c.code).join(', '));
  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error('Failed to add coupons:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
