
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');

const User = require('../models/User');
const Stock = require('../models/Stock');
const Watchlist = require('../models/Watchlist');

jest.setTimeout(15000);

describe('Watchlist API Tests', () => {
  let token;
  let userId;
  let stock;

  const testEmail = 'watchlisttest@example.com';
  const anotherEmail = 'anotherwatchlist@example.com';

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI);
  });

  beforeEach(async () => {
    const existingUsers = await User.find({
      email: { $in: [testEmail, anotherEmail] },
    }).select('_id');

    const existingUserIds = existingUsers.map((user) => user._id);

    await Watchlist.deleteMany({
      user: { $in: existingUserIds },
    });

    await User.deleteMany({
      email: { $in: [testEmail, anotherEmail] },
    });

    await Stock.deleteMany({ symbol: 'WATC' });

    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: 'Watchlist Test User',
        email: testEmail,
        password: 'Password123',
      });

    token = registerResponse.body.token;
    userId = registerResponse.body.user.id;

    stock = await Stock.create({
      symbol: 'WATC',
      companyName: 'Watchlist Test Company',
      currentPrice: 200,
      previousClose: 190,
      sector: 'Technology',
      description: 'Test stock for watchlist',
      isActive: true,
    });
  });

  afterEach(async () => {
    const users = await User.find({
      email: { $in: [testEmail, anotherEmail] },
    }).select('_id');

    const userIds = users.map((user) => user._id);

    await Watchlist.deleteMany({
      user: { $in: userIds },
    });

    await User.deleteMany({
      email: { $in: [testEmail, anotherEmail] },
    });

    await Stock.deleteMany({ symbol: 'WATC' });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  test('GET /api/watchlist should reject requests without authentication', async () => {
    const response = await request(app)
      .get('/api/watchlist');

    expect(response.statusCode).toBe(401);
  });

  test('GET /api/watchlist should return an empty watchlist for a new user', async () => {
    const response = await request(app)
      .get('/api/watchlist')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.totalStocks).toBe(0);
    expect(response.body.stocks).toHaveLength(0);
  });

  test('POST /api/watchlist should add a stock successfully', async () => {
    const response = await request(app)
      .post('/api/watchlist')
      .set('Authorization', `Bearer ${token}`)
      .send({ stockId: stock._id.toString() });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      'Stock added to watchlist successfully.'
    );

    const savedWatchlist = await Watchlist.findOne({ user: userId });

    expect(savedWatchlist.stocks).toHaveLength(1);
    expect(savedWatchlist.stocks[0].toString()).toBe(
      stock._id.toString()
    );
  });

  test('POST /api/watchlist should prevent duplicate stocks', async () => {
    await request(app)
      .post('/api/watchlist')
      .set('Authorization', `Bearer ${token}`)
      .send({ stockId: stock._id.toString() });

    const response = await request(app)
      .post('/api/watchlist')
      .set('Authorization', `Bearer ${token}`)
      .send({ stockId: stock._id.toString() });

    expect(response.statusCode).toBe(409);
    expect(response.body.success).toBe(false);
  });

  test('POST /api/watchlist should reject an invalid stock ID', async () => {
    const response = await request(app)
      .post('/api/watchlist')
      .set('Authorization', `Bearer ${token}`)
      .send({ stockId: 'invalid-id' });

    expect(response.statusCode).toBe(400);
  });

  test('GET /api/watchlist should return stock details', async () => {
    await request(app)
      .post('/api/watchlist')
      .set('Authorization', `Bearer ${token}`)
      .send({ stockId: stock._id.toString() });

    const response = await request(app)
      .get('/api/watchlist')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.totalStocks).toBe(1);
    expect(response.body.stocks[0].symbol).toBe('WATC');
    expect(response.body.stocks[0].companyName).toBe(
      'Watchlist Test Company'
    );
    expect(response.body.stocks[0].currentPrice).toBe(200);
  });

  test('DELETE /api/watchlist/:stockId should remove a stock', async () => {
    await request(app)
      .post('/api/watchlist')
      .set('Authorization', `Bearer ${token}`)
      .send({ stockId: stock._id.toString() });

    const response = await request(app)
      .delete(`/api/watchlist/${stock._id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    const savedWatchlist = await Watchlist.findOne({ user: userId });

    expect(savedWatchlist.stocks).toHaveLength(0);
  });

  test('DELETE /api/watchlist/:stockId should reject a stock not in the watchlist', async () => {
    const response = await request(app)
      .delete(`/api/watchlist/${stock._id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(404);
  });

  test('GET /api/watchlist should only return the logged-in user stocks', async () => {
    const anotherUser = await User.create({
      fullName: 'Another Watchlist User',
      email: anotherEmail,
      password: 'Password123',
    });

    await Watchlist.create({
      user: anotherUser._id,
      stocks: [stock._id],
    });

    const response = await request(app)
      .get('/api/watchlist')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.totalStocks).toBe(0);
    expect(response.body.stocks).toHaveLength(0);
  });
});
