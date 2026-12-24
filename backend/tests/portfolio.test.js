
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');

const User = require('../models/User');
const Stock = require('../models/Stock');
const Holding = require('../models/Holding');

jest.setTimeout(15000);

describe('Portfolio API Tests', () => {
  let token;
  let userId;

  const testEmail = 'portfoliotest@example.com';

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI);
  });

  beforeEach(async () => {
    await User.deleteMany({ email: testEmail });

    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: 'Portfolio Test User',
        email: testEmail,
        password: 'Password123',
      });

    token = registerResponse.body.token;
    userId = registerResponse.body.user.id;
  });

  afterEach(async () => {
    await Holding.deleteMany({ user: userId });
    await User.deleteMany({ email: testEmail });
    await Stock.deleteMany({ symbol: 'PORT' });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  test('GET /api/portfolio should reject requests without authentication', async () => {
    const response = await request(app)
      .get('/api/portfolio');

    expect(response.statusCode).toBe(401);
  });

  test('GET /api/portfolio should return an empty portfolio for a new user', async () => {
    const response = await request(app)
      .get('/api/portfolio')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.portfolio.holdings).toHaveLength(0);

    expect(response.body.portfolio.summary).toMatchObject({
      totalStocks: 0,
      totalInvested: 0,
      totalCurrentValue: 0,
      totalProfitLoss: 0,
      totalProfitLossPercentage: 0,
    });
  });

  test('GET /api/portfolio should calculate holding values and profit/loss correctly', async () => {
    const stock = await Stock.create({
      symbol: 'PORT',
      companyName: 'Portfolio Test Company',
      currentPrice: 120,
      previousClose: 115,
      sector: 'Technology',
      description: 'Test stock for portfolio calculations',
      isActive: true,
    });

    await Holding.create({
      user: userId,
      stock: stock._id,
      quantity: 5,
      averageBuyPrice: 100,
    });

    const response = await request(app)
      .get('/api/portfolio')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    const holding = response.body.portfolio.holdings[0];

    expect(holding.quantity).toBe(5);
    expect(holding.averageBuyPrice).toBe(100);
    expect(holding.currentPrice).toBe(120);
    expect(holding.investedValue).toBe(500);
    expect(holding.currentValue).toBe(600);
    expect(holding.profitLoss).toBe(100);
    expect(holding.profitLossPercentage).toBe(20);

    expect(response.body.portfolio.summary).toMatchObject({
      totalStocks: 1,
      totalInvested: 500,
      totalCurrentValue: 600,
      totalProfitLoss: 100,
      totalProfitLossPercentage: 20,
    });
  });

  test('GET /api/portfolio should only return the logged-in user holdings', async () => {
    const stock = await Stock.create({
      symbol: 'PORT',
      companyName: 'Portfolio Test Company',
      currentPrice: 120,
      previousClose: 115,
      sector: 'Technology',
      description: 'Test stock for portfolio calculations',
      isActive: true,
    });

    const anotherUser = await User.create({
      fullName: 'Another Test User',
      email: 'anotherportfolio@example.com',
      password: 'Password123',
    });

    await Holding.create({
      user: anotherUser._id,
      stock: stock._id,
      quantity: 10,
      averageBuyPrice: 100,
    });

    const response = await request(app)
      .get('/api/portfolio')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.portfolio.holdings).toHaveLength(0);

    await Holding.deleteMany({ user: anotherUser._id });
    await User.deleteOne({ _id: anotherUser._id });
  });
});
