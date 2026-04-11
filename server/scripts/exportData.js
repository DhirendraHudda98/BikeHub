import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Import all models
import Bike from '../models/Bike.js';
import User from '../models/User.js';
import Order from '../models/Order.js';
import CartItem from '../models/CartItem.js';
import Review from '../models/Review.js';
import Contact from '../models/Contact.js';
import Newsletter from '../models/Newsletter.js';
import FlashSale from '../models/FlashSale.js';
import Coupon from '../models/Coupon.js';
import GiftCard from '../models/GiftCard.js';
import NearbyShop from '../models/NearbyShop.js';
import AbandonedCart from '../models/AbandonedCart.js';
import PriceDropAlert from '../models/PriceDropAlert.js';
import StockNotification from '../models/StockNotification.js';
import CustomerPhoto from '../models/CustomerPhoto.js';

const models = {
  Bike,
  User,
  Order,
  CartItem,
  Review,
  Contact,
  Newsletter,
  FlashSale,
  Coupon,
  GiftCard,
  NearbyShop,
  AbandonedCart,
  PriceDropAlert,
  StockNotification,
  CustomerPhoto,
};

const LOCAL_DB_URI = 'mongodb://localhost:27017/bikehub';
const EXPORT_DIR = path.resolve(__dirname, '../data-export');

async function exportData() {
  console.log('🚀 Starting data export from local MongoDB...');
  console.log(`📊 Exporting to: ${EXPORT_DIR}`);

  // Ensure export directory exists
  if (!fs.existsSync(EXPORT_DIR)) {
    fs.mkdirSync(EXPORT_DIR, { recursive: true });
    console.log(`✅ Created export directory`);
  }

  try {
    // Connect to local MongoDB
    await mongoose.connect(LOCAL_DB_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    console.log('✅ Connected to local MongoDB at mongodb://localhost:27017');

    const exportTimestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const collections = {};

    // Export each model's data
    for (const [modelName, Model] of Object.entries(models)) {
      try {
        const count = await Model.countDocuments();
        if (count === 0) {
          console.log(`⏭️  Skipping ${modelName} (empty)`);
          collections[modelName] = { count: 0 };
          continue;
        }

        const data = await Model.find({}).lean();
        const filename = `${modelName}-${exportTimestamp}.json`;
        const filepath = path.join(EXPORT_DIR, filename);

        fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
        console.log(`✅ Exported ${modelName}: ${count} documents → ${filename}`);
        collections[modelName] = { count, filename };
      } catch (err) {
        console.error(`❌ Error exporting ${modelName}:`, err.message);
        collections[modelName] = { count: 0, error: err.message };
      }
    }

    // Create manifest file
    const manifest = {
      exportedAt: new Date().toISOString(),
      timestamp: exportTimestamp,
      sourceDatabase: LOCAL_DB_URI,
      collections,
      totalCollections: Object.keys(models).length,
      exportedCollections: Object.values(collections).filter(c => c.count > 0).length,
    };

    const manifestPath = path.join(EXPORT_DIR, 'MANIFEST.json');
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    console.log(`\n📋 Export Summary saved to MANIFEST.json`);
    console.log(`\n📦 All data exported successfully!`);
    console.log(`📂 Location: ${EXPORT_DIR}`);
    console.log(`\n🔄 Next steps:`);
    console.log(`1. Review the exported files in the data-export folder`);
    console.log(`2. Update server/.env with your MongoDB Atlas connection URI`);
    console.log(`3. Run: npm run migrate:import`);

  } catch (error) {
    console.error('❌ Export failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('\n⚠️  Local MongoDB is not running!');
      console.error('Start MongoDB locally with: mongod');
    }
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\n✅ Disconnected from local MongoDB');
  }
}

exportData();
