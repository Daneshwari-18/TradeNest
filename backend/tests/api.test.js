
const request = require('supertest');
const app = require('../app');

// ==========================================
// TradeNest API Tests
// ==========================================

describe('TradeNest API Tests', () => {
  test('GET / should return API running message', async () => {
    const response = await request(app).get('/');

    expect(response.statusCode).toBe(200);
    expect(response.text).toBe('TradeNest API is running!');
  });
});
