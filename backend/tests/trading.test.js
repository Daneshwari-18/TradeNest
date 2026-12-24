
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');

const User = require('../models/User');
const Stock = require('../models/Stock');
const Holding = require('../models/Holding');
const Transaction = require('../models/Transaction');

jest.setTimeout(15000);

// ==========================================
// TradeNest Virtual Trading Tests
// ==========================================

describe('TradeNest Virtual Trading Tests', () => {
  let testUser;
  let testStock;
  let authToken;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI);
  });

  beforeEach(async () => {
    // Remove previous test data
    await User.deleteMany({
      email: 'tradingtest@example.com',
    });

    await Stock.deleteMany({
      symbol: 'TRD',
    });

    // Create a test user
    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: 'Trading Test User',
        email: 'tradingtest@example.com',
        password: 'TestPassword123',
      });

    authToken = registerResponse.body.token;

    testUser = await User.findOne({
      email: 'tradingtest@example.com',
    });

    // Create a test stock
    testStock = await Stock.create({
      symbol: 'TRD',
      companyName: 'Trading Test Company',
      currentPrice: 100,
      previousClose: 95,
      sector: 'Technology',
      isActive: true,
    });
  });

  afterEach(async () => {
    if (testUser) {
      await Holding.deleteMany({
        user: testUser._id,
      });

      await Transaction.deleteMany({
        user: testUser._id,
      });
    }

    await User.deleteMany({
      email: 'tradingtest@example.com',
    });

    await Stock.deleteMany({
      symbol: 'TRD',
    });
  });

  // ==========================================
  // BUY STOCK TESTS
  // ==========================================

  test('POST /api/trading/buy should purchase stock successfully', async () => {
    const response = await request(app)
      .post('/api/trading/buy')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        stockId: testStock._id.toString(),
        quantity: 5,
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.stock.symbol).toBe('TRD');
    expect(response.body.data.quantity).toBe(5);
    expect(response.body.data.totalAmount).toBe(500);
    expect(response.body.data.remainingBalance).toBe(99500);
  });

  test('POST /api/trading/buy should reject purchase with insufficient balance', async () => {
    const response = await request(app)
      .post('/api/trading/buy')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        stockId: testStock._id.toString(),
        quantity: 2000,
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Insufficient virtual balance.');

    const updatedUser = await User.findById(testUser._id);

    expect(updatedUser.virtualBalance).toBe(100000);
  });

  test('POST /api/trading/buy should reject an invalid stock ID', async () => {
    const response = await request(app)
      .post('/api/trading/buy')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        stockId: 'invalid-stock-id',
        quantity: 5,
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      'Please provide a valid stock ID.'
    );
  });

  test('POST /api/trading/buy should reject invalid quantity', async () => {
    const response = await request(app)
      .post('/api/trading/buy')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        stockId: testStock._id.toString(),
        quantity: 0,
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      'Quantity must be a positive whole number.'
    );
  });

  test('POST /api/trading/buy should reject requests without authentication', async () => {
    const response = await request(app)
      .post('/api/trading/buy')
      .send({
        stockId: testStock._id.toString(),
        quantity: 5,
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      'Not authorized, no token provided.'
    );
  });

  test('POST /api/trading/buy should update an existing holding', async () => {
    // First purchase
    await request(app)
      .post('/api/trading/buy')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        stockId: testStock._id.toString(),
        quantity: 5,
      });

    // Second purchase
    const response = await request(app)
      .post('/api/trading/buy')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        stockId: testStock._id.toString(),
        quantity: 5,
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.data.quantity).toBe(10);
    expect(response.body.data.averageBuyPrice).toBe(100);
    expect(response.body.data.remainingBalance).toBe(99000);

    const holdings = await Holding.find({
      user: testUser._id,
      stock: testStock._id,
    });

    expect(holdings.length).toBe(1);
    expect(holdings[0].quantity).toBe(10);
  });

  // ==========================================
  // SELL STOCK TESTS
  // ==========================================

  test('POST /api/trading/sell should sell stock successfully', async () => {
    // First, purchase 5 shares
    await request(app)
      .post('/api/trading/buy')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        stockId: testStock._id.toString(),
        quantity: 5,
      });

    // Sell 2 shares
    const response = await request(app)
      .post('/api/trading/sell')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        stockId: testStock._id.toString(),
        quantity: 2,
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.stock.symbol).toBe('TRD');
    expect(response.body.data.soldQuantity).toBe(2);
    expect(response.body.data.remainingQuantity).toBe(3);
    expect(response.body.data.totalAmount).toBe(200);
    expect(response.body.data.remainingBalance).toBe(99700);

    const holding = await Holding.findOne({
      user: testUser._id,
      stock: testStock._id,
    });

    expect(holding.quantity).toBe(3);
    expect(response.body.data.transaction.type).toBe('SELL');
  });

  test('POST /api/trading/sell should reject selling more shares than owned', async () => {
    // Purchase 5 shares
    await request(app)
      .post('/api/trading/buy')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        stockId: testStock._id.toString(),
        quantity: 5,
      });

    // Try to sell 6 shares
    const response = await request(app)
      .post('/api/trading/sell')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        stockId: testStock._id.toString(),
        quantity: 6,
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      'You do not have enough shares to sell.'
    );

    const updatedUser = await User.findById(testUser._id);
    expect(updatedUser.virtualBalance).toBe(99500);

    const holding = await Holding.findOne({
      user: testUser._id,
      stock: testStock._id,
    });

    expect(holding.quantity).toBe(5);
  });

  test('POST /api/trading/sell should remove holding when all shares are sold', async () => {
    // Purchase 5 shares
    await request(app)
      .post('/api/trading/buy')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        stockId: testStock._id.toString(),
        quantity: 5,
      });

    // Sell all 5 shares
    const response = await request(app)
      .post('/api/trading/sell')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        stockId: testStock._id.toString(),
        quantity: 5,
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.soldQuantity).toBe(5);
    expect(response.body.data.remainingQuantity).toBe(0);
    expect(response.body.data.remainingBalance).toBe(100000);

    const holding = await Holding.findOne({
      user: testUser._id,
      stock: testStock._id,
    });

    expect(holding).toBeNull();
  });

  test('POST /api/trading/sell should reject invalid quantity', async () => {
    const response = await request(app)
      .post('/api/trading/sell')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        stockId: testStock._id.toString(),
        quantity: 0,
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      'Quantity must be a positive whole number.'
    );
  });

  test('POST /api/trading/sell should reject requests without authentication', async () => {
    const response = await request(app)
      .post('/api/trading/sell')
      .send({
        stockId: testStock._id.toString(),
        quantity: 2,
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      'Not authorized, no token provided.'
    );
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });
});
