
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');

const User = require('../models/User');
const Stock = require('../models/Stock');
const Transaction = require('../models/Transaction');

jest.setTimeout(15000);

describe('Transaction History API Tests', () => {
  let token;
  let userId;
  let stock;

  const testEmail = 'transactiontest@example.com';

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI);
  });

  beforeEach(async () => {
    await User.deleteMany({
      email: {
        $in: [testEmail, 'anothertransaction@example.com'],
      },
    });

    await Stock.deleteMany({ symbol: 'TRNX' });

    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: 'Transaction Test User',
        email: testEmail,
        password: 'Password123',
      });

    token = registerResponse.body.token;
    userId = registerResponse.body.user.id;

    stock = await Stock.create({
      symbol: 'TRNX',
      companyName: 'Transaction Test Company',
      currentPrice: 150,
      previousClose: 145,
      sector: 'Technology',
      description: 'Test stock for transaction history',
      isActive: true,
    });
  });

  afterEach(async () => {
    await Transaction.deleteMany({
      user: {
        $in: await User.find({
          email: {
            $in: [testEmail, 'anothertransaction@example.com'],
          },
        }).distinct('_id'),
      },
    });

    await User.deleteMany({
      email: {
        $in: [testEmail, 'anothertransaction@example.com'],
      },
    });

    await Stock.deleteMany({ symbol: 'TRNX' });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  test('GET /api/transactions should reject requests without authentication', async () => {
    const response = await request(app)
      .get('/api/transactions');

    expect(response.statusCode).toBe(401);
  });

  test('GET /api/transactions should return an empty history for a new user', async () => {
    const response = await request(app)
      .get('/api/transactions')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.totalTransactions).toBe(0);
    expect(response.body.transactions).toHaveLength(0);
  });

  test('GET /api/transactions should return transaction details with stock information', async () => {
    await Transaction.create({
      user: userId,
      stock: stock._id,
      type: 'BUY',
      quantity: 5,
      price: 100,
      totalAmount: 500,
    });

    const response = await request(app)
      .get('/api/transactions')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.totalTransactions).toBe(1);

    const transaction = response.body.transactions[0];

    expect(transaction.type).toBe('BUY');
    expect(transaction.quantity).toBe(5);
    expect(transaction.price).toBe(100);
    expect(transaction.totalAmount).toBe(500);
    expect(transaction.stock.symbol).toBe('TRNX');
    expect(transaction.stock.companyName).toBe(
      'Transaction Test Company'
    );
  });

  test('GET /api/transactions should return newest transactions first', async () => {
    const olderDate = new Date('2026-01-01T10:00:00Z');
    const newerDate = new Date('2026-01-02T10:00:00Z');

    await Transaction.create([
      {
        user: userId,
        stock: stock._id,
        type: 'BUY',
        quantity: 2,
        price: 100,
        totalAmount: 200,
        createdAt: olderDate,
      },
      {
        user: userId,
        stock: stock._id,
        type: 'SELL',
        quantity: 1,
        price: 150,
        totalAmount: 150,
        createdAt: newerDate,
      },
    ]);

    const response = await request(app)
      .get('/api/transactions')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.totalTransactions).toBe(2);

    expect(response.body.transactions[0].type).toBe('SELL');
    expect(response.body.transactions[1].type).toBe('BUY');

    const firstDate = new Date(
      response.body.transactions[0].createdAt
    );

    const secondDate = new Date(
      response.body.transactions[1].createdAt
    );

    expect(firstDate.getTime()).toBeGreaterThan(
      secondDate.getTime()
    );
  });

  test('GET /api/transactions should only return the logged-in user transactions', async () => {
    const anotherUser = await User.create({
      fullName: 'Another Transaction User',
      email: 'anothertransaction@example.com',
      password: 'Password123',
    });

    await Transaction.create({
      user: anotherUser._id,
      stock: stock._id,
      type: 'BUY',
      quantity: 10,
      price: 100,
      totalAmount: 1000,
    });

    const response = await request(app)
      .get('/api/transactions')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.totalTransactions).toBe(0);
    expect(response.body.transactions).toHaveLength(0);
  });
});
