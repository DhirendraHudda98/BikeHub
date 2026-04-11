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

const ATLAS_DB_URI = process.env.MONGODB_URI;
const EXPORT_DIR = path.resolve(__dirname, '../data-export');

async function importData() {
  if (!ATLAS_DB_URI) {
    console.error('❌ MONGODB_URI is not set in server/.env');
    console.error('Please add your MongoDB Atlas connection string to server/.env');
    process.exit(1);
  }

  console.log('🚀 Starting data import to MongoDB Atlas...');
  console.log(`📊 Importing from: ${EXPORT_DIR}`);

  // Check if export directory exists
  if (!fs.existsSync(EXPORT_DIR)) {
    console.error(`❌ Export directory not found: ${EXPORT_DIR}`);
    console.error('Run npm run migrate:export first to export data from local MongoDB');
    process.exit(1);
  }

  try {
    // Connect to MongoDB Atlas
    await mongoose.connect(ATLAS_DB_URI, {
      maxPoolSize: 10,
    });
    console.log('✅ Connected to MongoDB Atlas');

    let totalImported = 0;
    const importResults = {};

    // Read manifest to know which files to import
    const manifestPath = path.join(EXPORT_DIR, 'MANIFEST.json');
    let manifest = {};

    if (fs.existsSync(manifestPath)) {
      manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
      console.log(`📋 Using manifest from: ${manifest.exportedAt}`);
    }

    // Import each collection
    for (const [modelName, fileInfo] of Object.entries(manifest.collections || {})) {
      if (fileInfo.count === 0 || !fileInfo.filename) {
        console.log(`⏭️  Skipping ${modelName} (empty or missing)`);
        continue;
      }

      try {
        const filePath = path.join(EXPORT_DIR, fileInfo.filename);

        if (!fs.existsSync(filePath)) {
          console.warn(`⚠️  File not found, searching for latest ${modelName} export...`);
          // Try to find the file with other timestamps
          const files = fs.readdirSync(EXPORT_DIR);
          const modelFiles = files.filter(f => f.startsWith(modelName) && f.endsWith('.json'));
          if (modelFiles.length === 0) {
            console.log(`⏭️  No export file found for ${modelName}`);
            importResults[modelName] = { count: 0, error: 'File not found' };
            continue;
          }
          filePath = path.join(EXPORT_DIR, modelFiles[0]);
        }

        const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        const Model = models[modelName];

        if (!Model) {
          console.warn(`⚠️  Model ${modelName} not found`);
          continue;
        }

        // Clear existing data in Atlas (optional - comment out if you want to preserve)
        // await Model.deleteMany({});

        // Insert new data
        const result = await Model.insertMany(data, { ordered: false });
        console.log(`✅ Imported ${modelName}: ${result.length} documents`);
        importResults[modelName] = { count: result.length, success: true };
        totalImported += result.length;
      } catch (err) {
        if (err.code === 11000) {
          // Duplicate key error - data already exists
          console.log(`ℹ️  ${modelName}: Data already exists in Atlas (skipped)`);
          importResults[modelName] = { count: 0, message: 'Data already exists' };
        } else {
          console.error(`❌ Error importing ${modelName}:`, err.message);
          importResults[modelName] = { count: 0, error: err.message };
        }
      }
    }

    console.log(`\n📦 Import Summary:`);
    console.log(`Total documents imported: ${totalImported}`);
    console.log(`\n✅ Data migration to MongoDB Atlas completed!`);
    console.log(`\n🎉 Your backend is now using MongoDB Atlas!`);
    console.log(`\n🚀 Start your server with: npm run dev`);

  } catch (error) {
    console.error('❌ Import failed:', error.message);
    if (error.message.includes('authentication failed')) {
      console.error('\n⚠️  Authentication failed!');
      console.error('Check your MongoDB Atlas credentials and network access settings');
    } else if (error.message.includes('ENOTFOUND')) {
      console.error('\n⚠️  Connection failed!');
      console.error('Verify your MongoDB Atlas connection string is correct');
    }
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\n✅ Disconnected from MongoDB Atlas');
  }
}

importData();
