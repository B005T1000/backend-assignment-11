const request = require('supertest');
const app = require('../app');
const { sequelize, Plant } = require('../database/setup');

beforeAll(async () => await sequelize.sync({ force: true }));
afterAll(async () => await sequelize.close());

describe('Plant API Endpoints', () => {
  it('should create a new plant cutting', async () => {
    const res = await request(app)
      .post('/api/plants')
      .send({ species: 'Snake Plant', condition: 'Healthy' });
    expect(res.statusCode).toBe(201);
    expect(res.body.species).toBe('Snake Plant');
  });

  it('should return 404 for a non-existent plant update', async () => {
    const res = await request(app).put('/api/plants/999').send({ condition: 'Dying' });
    expect(res.statusCode).toBe(404);
  });
});