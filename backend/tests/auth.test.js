
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const User = require('../models/User');

jest.setTimeout(15000);

// ==========================================
// TradeNest Authentication Tests
// ==========================================

describe('TradeNest Authentication Tests', () => {
  let authToken;

  const testUser = {
    fullName: 'Test User',
    email: 'testuser.tradenest@example.com',
    password: 'TestPassword123',
  };

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI);
  });

  beforeEach(async () => {
    await User.deleteMany({
      email: testUser.email,
    });
  });

  afterEach(async () => {
    await User.deleteMany({
      email: testUser.email,
    });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  test('POST /api/auth/register should register a new user', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send(testUser);

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();
    expect(response.body.user.email).toBe(testUser.email);
    expect(response.body.user.virtualBalance).toBe(100000);
  });

  test('POST /api/auth/register should reject duplicate email', async () => {
    await request(app)
      .post('/api/auth/register')
      .send(testUser);

    const response = await request(app)
      .post('/api/auth/register')
      .send(testUser);

    expect(response.statusCode).toBe(409);
    expect(response.body.success).toBe(false);
  });

  test('POST /api/auth/login should login with correct credentials', async () => {
    await request(app)
      .post('/api/auth/register')
      .send(testUser);

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();
  });

  test('POST /api/auth/login should reject incorrect password', async () => {
    await request(app)
      .post('/api/auth/register')
      .send(testUser);

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUser.email,
        password: 'WrongPassword123',
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test('GET /api/auth/profile should reject requests without a token', async () => {
    const response = await request(app)
      .get('/api/auth/profile');

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test('GET /api/auth/profile should reject an invalid token', async () => {
    const response = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', 'Bearer invalidtoken');

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test('GET /api/auth/profile should return profile with a valid token', async () => {
    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send(testUser);

    authToken = registerResponse.body.token;

    const response = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.user.email).toBe(testUser.email);
    expect(response.body.user.fullName).toBe(testUser.fullName);
  });
});
