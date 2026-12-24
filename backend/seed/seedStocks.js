
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Stock = require('../models/Stock');
const stockData = require('./stockData');

const seedStocks = async () => {
  try {
    await connectDB();

    for (const stock of stockData) {
      await Stock.findOneAndUpdate(
        { symbol: stock.symbol },
        stock,
        {
          upsert: true,
          returnDocument: 'after',
          runValidators: true,
          setDefaultsOnInsert: true,
        }
      );
    }

    console.log(`${stockData.length} stocks seeded successfully!`);
  } catch (error) {
    console.error('Stock seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedStocks();
