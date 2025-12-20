process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/app');

describe('Math API', () => {
  test('GET /math/lcm returns the LCM', async () => {
    const response = await request(app).get('/math/lcm?numbers=4,6,8');
    expect(response.status).toBe(200);
    expect(response.body.result).toBe(24);
  });

  test('GET /math/lcm validates numbers', async () => {
    const response = await request(app).get('/math/lcm?numbers=4,foo,8');
    expect(response.status).toBe(400);
  });

  test('GET /math/next returns number + 1', async () => {
    const response = await request(app).get('/math/next?number=7');
    expect(response.status).toBe(200);
    expect(response.body.result).toBe(8);
  });

  test('GET /math/next validates number', async () => {
    const response = await request(app).get('/math/next?number=abc');
    expect(response.status).toBe(400);
  });
});
