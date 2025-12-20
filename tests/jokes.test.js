process.env.NODE_ENV = 'test';

jest.mock('../src/services/externalJokes', () => ({
  fetchChuckJoke: jest.fn(),
  fetchDadJoke: jest.fn()
}));

const request = require('supertest');
const app = require('../src/app');
const { initDb, query, close } = require('../src/db');
const { fetchChuckJoke, fetchDadJoke } = require('../src/services/externalJokes');

beforeAll(async () => {
  await initDb();
});

beforeEach(async () => {
  await query('TRUNCATE jokes RESTART IDENTITY');
  jest.clearAllMocks();
});

afterAll(async () => {
  await close();
});

describe('Jokes API', () => {
  test('GET /jokes returns 404 when empty', async () => {
    const response = await request(app).get('/jokes');
    expect(response.status).toBe(404);
    expect(response.body.error).toBe('No jokes found');
  });

  test('POST /jokes creates a joke', async () => {
    const response = await request(app).post('/jokes').send({ text: 'Hello' });
    expect(response.status).toBe(201);
    expect(response.body.text).toBe('Hello');
    expect(response.body.id).toBe(1);
  });

  test('GET /jokes returns a stored joke', async () => {
    await query('INSERT INTO jokes (text) VALUES ($1)', ['Stored joke']);
    const response = await request(app).get('/jokes');
    expect(response.status).toBe(200);
    expect(response.body.text).toBe('Stored joke');
  });

  test('PUT /jokes/:number updates a joke', async () => {
    const result = await query('INSERT INTO jokes (text) VALUES ($1) RETURNING id', ['Old']);
    const response = await request(app)
      .put(`/jokes/${result.rows[0].id}`)
      .send({ text: 'New' });

    expect(response.status).toBe(200);
    expect(response.body.text).toBe('New');
  });

  test('DELETE /jokes/:number deletes a joke', async () => {
    const result = await query('INSERT INTO jokes (text) VALUES ($1) RETURNING id', ['Bye']);
    const response = await request(app).delete(`/jokes/${result.rows[0].id}`);
    expect(response.status).toBe(204);
  });

  test('GET /jokes/chuck returns external joke', async () => {
    fetchChuckJoke.mockResolvedValue('Chuck joke');
    const response = await request(app).get('/jokes/chuck');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ source: 'chuck', text: 'Chuck joke' });
  });

  test('GET /jokes/dad returns external joke', async () => {
    fetchDadJoke.mockResolvedValue('Dad joke');
    const response = await request(app).get('/jokes/dad');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ source: 'dad', text: 'Dad joke' });
  });

  test('GET /jokes/unknown returns 400', async () => {
    const response = await request(app).get('/jokes/unknown');
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Invalid joke source');
  });

  test('GET /jokes/chuck returns 502 on external failure', async () => {
    fetchChuckJoke.mockRejectedValue(new Error('boom'));
    const response = await request(app).get('/jokes/chuck');
    expect(response.status).toBe(502);
    expect(response.body.error).toBe('Failed to fetch external joke');
  });
});
