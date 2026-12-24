
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const Stock = require('../models/Stock');

jest.setTimeout(15000);

// ==========================================
// TradeNest Stock Management Tests
// ==========================================

describe('TradeNest Stock Management Tests', () => {
  let testStock;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI);
  });

  beforeEach(async () => {
    // Remove previous test stocks
    await Stock.deleteMany({
      symbol: { $in: ['TST', 'TST2'] },
    });

    // Create a test stock
    testStock = await Stock.create({
      symbol: 'TST',
      companyName: 'Test Company',
      currentPrice: 1500,
      previousClose: 1450,
      sector: 'Technology',
      description: 'Test stock for API testing',
      isActive: true,
    });
  });

  afterEach(async () => {
    // Remove test stocks
    await Stock.deleteMany({
      symbol: { $in: ['TST', 'TST2'] },
    });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  test('GET /api/stocks should return all active stocks', async () => {
    const response = await request(app)
      .get('/api/stocks');

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.stocks).toBeDefined();

    const testStockExists = response.body.stocks.some(
      (stock) => stock.symbol === 'TST'
    );

    expect(testStockExists).toBe(true);
  });

  test('GET /api/stocks/search should find a stock by symbol', async () => {
    const response = await request(app)
      .get('/api/stocks/search?keyword=TST');

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.count).toBeGreaterThan(0);
    expect(response.body.stocks[0].symbol).toBe('TST');
  });

  test('GET /api/stocks/search should reject an empty keyword', async () => {
    const response = await request(app)
      .get('/api/stocks/search?keyword=');

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test('GET /api/stocks/:id should return stock details', async () => {
    const response = await request(app)
      .get(`/api/stocks/${testStock._id}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.stock.symbol).toBe('TST');
    expect(response.body.stock.companyName).toBe('Test Company');
    expect(response.body.stock.currentPrice).toBe(1500);
  });

  test('GET /api/stocks/:id should return 404 for a missing stock', async () => {
    const nonExistingId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .get(`/api/stocks/${nonExistingId}`);

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
  });
});
