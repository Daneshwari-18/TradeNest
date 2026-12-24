
const request = require('supertest');
const mongoose = require('mongoose');

const app = require('../app');
const User = require('../models/User');
const Stock = require('../models/Stock');

jest.setTimeout(30000);

describe('TradeNest Admin API Tests', () => {
  let userToken;
  let adminToken;
  let testStockId;

  const userEmail = 'admin.test.user@tradenest.com';
  const adminEmail = 'admin.test.admin@tradenest.com';
  const testSymbol = 'ADMINTEST';

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI);
  });

  beforeEach(async () => {
    await User.deleteMany({
      email: { $in: [userEmail, adminEmail] },
    });

    await Stock.deleteMany({
      symbol: {
        $in: [testSymbol, 'ADMINACTIVE', 'ADMININACTIVE'],
      },
    });

    const userResponse = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: 'Regular Test User',
        email: userEmail,
        password: 'TestPassword123',
      });

    userToken = userResponse.body.token;

    const adminResponse = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: 'Admin Test User',
        email: adminEmail,
        password: 'TestPassword123',
      });

    adminToken = adminResponse.body.token;

    await User.findOneAndUpdate(
      { email: adminEmail },
      { role: 'admin' }
    );
  });

  afterEach(async () => {
    await User.deleteMany({
      email: { $in: [userEmail, adminEmail] },
    });

    await Stock.deleteMany({
      symbol: {
        $in: [testSymbol, 'ADMINACTIVE', 'ADMININACTIVE'],
      },
    });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  // Admin user management tests

  test('should reject requests without authentication', async () => {
    const response = await request(app)
      .get('/api/admin/users');

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test('should reject regular users with 403 status', async () => {
    const response = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
  });

  test('should allow admins to view all registered users', async () => {
    const response = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.totalUsers).toBeGreaterThanOrEqual(2);

    const emails = response.body.users.map((user) => user.email);

    expect(emails).toContain(userEmail);
    expect(emails).toContain(adminEmail);
  });

  test('should never return user passwords', async () => {
    const response = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);

    response.body.users.forEach((user) => {
      expect(user).not.toHaveProperty('password');
    });
  });

  // Admin stock management tests


  test('should allow admins to view all stocks including inactive stocks', async () => {
    await Stock.create([
      {
        symbol: 'ADMINACTIVE',
        companyName: 'Active Test Company',
        currentPrice: 1500,
        previousClose: 1450,
        sector: 'Technology',
        isActive: true,
      },
      {
        symbol: 'ADMININACTIVE',
        companyName: 'Inactive Test Company',
        currentPrice: 1200,
        previousClose: 1150,
        sector: 'Finance',
        isActive: false,
      },
    ]);

    const response = await request(app)
      .get('/api/admin/stocks')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.totalStocks).toBeGreaterThanOrEqual(2);

    const symbols = response.body.stocks.map((stock) => stock.symbol);

    expect(symbols).toContain('ADMINACTIVE');
    expect(symbols).toContain('ADMININACTIVE');
  });

  test('should reject regular users from viewing all stocks', async () => {
    const response = await request(app)
      .get('/api/admin/stocks')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
  });

  test('should reject unauthenticated requests for all stocks', async () => {
    const response = await request(app)
      .get('/api/admin/stocks');

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });


  test('should allow admins to create a new stock', async () => {
    const response = await request(app)
      .post('/api/admin/stocks')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        symbol: testSymbol,
        companyName: 'Admin Test Company',
        currentPrice: 1500,
        previousClose: 1450,
        sector: 'Technology',
        description: 'Stock created for admin API testing.',
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.stock.symbol).toBe(testSymbol);
    expect(response.body.stock.currentPrice).toBe(1500);
  });

  test('should reject stock creation by regular users', async () => {
    const response = await request(app)
      .post('/api/admin/stocks')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        symbol: testSymbol,
        companyName: 'Admin Test Company',
        currentPrice: 1500,
        previousClose: 1450,
        sector: 'Technology',
      });

    expect(response.status).toBe(403);
  });

  test('should reject duplicate stock symbols', async () => {
    await Stock.create({
      symbol: testSymbol,
      companyName: 'Admin Test Company',
      currentPrice: 1500,
      previousClose: 1450,
      sector: 'Technology',
    });

    const response = await request(app)
      .post('/api/admin/stocks')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        symbol: testSymbol,
        companyName: 'Duplicate Company',
        currentPrice: 1600,
        previousClose: 1550,
        sector: 'Technology',
      });

    expect(response.status).toBe(409);
  });

  test('should reject invalid stock prices', async () => {
    const response = await request(app)
      .post('/api/admin/stocks')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        symbol: testSymbol,
        companyName: 'Admin Test Company',
        currentPrice: -100,
        previousClose: 1450,
        sector: 'Technology',
      });

    expect(response.status).toBe(400);
  });

  test('should allow admins to update stock details', async () => {
    const stock = await Stock.create({
      symbol: testSymbol,
      companyName: 'Admin Test Company',
      currentPrice: 1500,
      previousClose: 1450,
      sector: 'Technology',
    });

    testStockId = stock._id;

    const response = await request(app)
      .put(`/api/admin/stocks/${testStockId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        currentPrice: 1600,
        sector: 'Finance',
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.stock.currentPrice).toBe(1600);
    expect(response.body.stock.sector).toBe('Finance');
  });

  test('should reject invalid stock update prices', async () => {
    const stock = await Stock.create({
      symbol: testSymbol,
      companyName: 'Admin Test Company',
      currentPrice: 1500,
      previousClose: 1450,
      sector: 'Technology',
    });

    const response = await request(app)
      .put(`/api/admin/stocks/${stock._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        currentPrice: -500,
      });

    expect(response.status).toBe(400);
  });

  test('should allow admins to deactivate a stock', async () => {
    const stock = await Stock.create({
      symbol: testSymbol,
      companyName: 'Admin Test Company',
      currentPrice: 1500,
      previousClose: 1450,
      sector: 'Technology',
    });

    const response = await request(app)
      .patch(`/api/admin/stocks/${stock._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        isActive: false,
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.stock.isActive).toBe(false);
  });

  test('should reject invalid stock status values', async () => {
    const stock = await Stock.create({
      symbol: testSymbol,
      companyName: 'Admin Test Company',
      currentPrice: 1500,
      previousClose: 1450,
      sector: 'Technology',
    });

    const response = await request(app)
      .patch(`/api/admin/stocks/${stock._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        isActive: 'false',
      });

    expect(response.status).toBe(400);
  });
});
