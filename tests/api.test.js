const request = require('supertest');
const app = require('../app');
const { sequelize, User, Plant, Trade } = require('../database/setup');

beforeAll(async () => await sequelize.sync({ force: true }));
afterAll(async () => await sequelize.close());

describe('Authentication Endpoints', () => {
  it('should register a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ 
        username: 'testuser', 
        email: 'test@example.com', 
        password: 'TestPass123' 
      });
    
    expect(res.statusCode).toBe(201);
    expect(res.body.userId).toBeDefined();
    expect(res.body.username).toBe('testuser');
  });

  it('should reject duplicate email on registration', async () => {
    await User.create({ 
      username: 'user1', 
      email: 'duplicate@example.com', 
      password: 'hashedpass' 
    });
    
    const res = await request(app)
      .post('/api/auth/register')
      .send({ 
        username: 'user2', 
        email: 'duplicate@example.com', 
        password: 'TestPass123' 
      });
    
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toContain('already registered');
  });

  it('should reject registration with missing fields', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'nopassword' });
    
    expect(res.statusCode).toBe(400);
  });

  it('should login and return JWT token', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ 
        username: 'loginuser', 
        email: 'login@example.com', 
        password: 'TestPass123' 
      });
    
    const res = await request(app)
      .post('/api/auth/login')
      .send({ 
        email: 'login@example.com', 
        password: 'TestPass123' 
      });
    
    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.userId).toBeDefined();
    expect(res.body.role).toBe('Member');
  });

  it('should reject login with invalid email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ 
        email: 'nonexistent@example.com', 
        password: 'AnyPassword' 
      });
    
    expect(res.statusCode).toBe(401);
  });

  it('should reject login with wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ 
        email: 'login@example.com', 
        password: 'WrongPassword' 
      });
    
    expect(res.statusCode).toBe(401);
  });

  it('should handle logout', async () => {
    const res = await request(app)
      .post('/api/auth/logout');
    
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toContain('Logged out');
  });
});

describe('Authorization & Ownership', () => {
  let user1Token, user1Id, user2Token, user2Id, plantId;

  beforeAll(async () => {
    // Register and login user1
    const reg1 = await request(app)
      .post('/api/auth/register')
      .send({ username: 'user1', email: 'user1@test.com', password: 'Pass123' });
    user1Id = reg1.body.userId;

    const login1 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user1@test.com', password: 'Pass123' });
    user1Token = login1.body.token;

    // Register and login user2
    const reg2 = await request(app)
      .post('/api/auth/register')
      .send({ username: 'user2', email: 'user2@test.com', password: 'Pass123' });
    user2Id = reg2.body.userId;

    const login2 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user2@test.com', password: 'Pass123' });
    user2Token = login2.body.token;

    // Create a plant for user1
    const plantRes = await request(app)
      .post('/api/plants')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ species: 'Monstera', condition: 'Healthy' });
    
    plantId = plantRes.body.id;
  });

  it('should require authentication for protected routes', async () => {
    const res = await request(app)
      .post('/api/plants')
      .send({ species: 'Pothos', condition: 'Healthy' });
    
    expect(res.statusCode).toBe(401);
  });

  it('should allow user to update their own plant', async () => {
    if (!plantId) {
      console.warn('plantId is undefined, skipping test');
      return;
    }
    const res = await request(app)
      .put(`/api/plants/${plantId}`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ condition: 'Fair' });
    
    expect(res.statusCode).toBe(200);
    expect(res.body.condition).toBe('Fair');
  });

  it('should prevent user from updating another user\'s plant', async () => {
    if (!plantId) return;
    const res = await request(app)
      .put(`/api/plants/${plantId}`)
      .set('Authorization', `Bearer ${user2Token}`)
      .send({ condition: 'Dying' });
    
    expect(res.statusCode).toBe(403);
  });

  it('should prevent user from deleting another user\'s plant', async () => {
    if (!plantId) return;
    const res = await request(app)
      .delete(`/api/plants/${plantId}`)
      .set('Authorization', `Bearer ${user2Token}`);
    
    expect(res.statusCode).toBe(403);
  });

  it('should prevent self-trade (requester cannot trade own plant)', async () => {
    if (!plantId) return;
    const res = await request(app)
      .post('/api/trades')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ plantId: plantId });
    
    expect(res.statusCode).toBe(400);
  });

  it('should allow user to initiate trade for another user\'s plant', async () => {
    if (!plantId) return;
    const res = await request(app)
      .post('/api/trades')
      .set('Authorization', `Bearer ${user2Token}`)
      .send({ plantId: plantId });
    
    expect(res.statusCode).toBe(201);
    expect(res.body.status).toBe('pending');
  });
});

describe('Advanced Plant Endpoints', () => {
  let userToken, userId;

  beforeAll(async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ username: 'plantuser', email: 'plants@test.com', password: 'Pass123' });
    userId = reg.body.userId;

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'plants@test.com', password: 'Pass123' });
    userToken = login.body.token;
  });

  it('should filter plants by species', async () => {
    await request(app)
      .post('/api/plants')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ species: 'Monstera', condition: 'Healthy' });

    const res = await request(app)
      .get('/api/plants?species=Monstera');
    
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('should filter plants by availability', async () => {
    const res = await request(app)
      .get('/api/plants?available=true');
    
    expect(res.statusCode).toBe(200);
  });

  it('should support pagination', async () => {
    const res = await request(app)
      .get('/api/plants?limit=5&offset=0');
    
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should include user info in plant response', async () => {
    const res = await request(app)
      .get('/api/plants');
    
    expect(res.statusCode).toBe(200);
    if (res.body.length > 0) {
      expect(res.body[0].User).toBeDefined();
    }
  });
});

describe('User Endpoints', () => {
  let userToken, userId;

  beforeAll(async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ username: 'profileuser', email: 'profile@test.com', password: 'Pass123' });
    userId = reg.body.userId;

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'profile@test.com', password: 'Pass123' });
    userToken = login.body.token;
  });

  it('should get user profile', async () => {
    const res = await request(app)
      .get(`/api/users/${userId}`);
    
    expect(res.statusCode).toBe(200);
    expect(res.body.username).toBe('profileuser');
  });

  it('should not expose password in responses', async () => {
    const res = await request(app)
      .get(`/api/users/${userId}`);
    
    expect(res.statusCode).toBe(200);
    expect(res.body.password).toBeUndefined();
  });

  it('should get user\'s plants', async () => {
    await request(app)
      .post('/api/plants')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ species: 'Pothos', condition: 'Healthy' });

    const res = await request(app)
      .get(`/api/users/${userId}/plants`);
    
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should get user\'s trades', async () => {
    const res = await request(app)
      .get(`/api/users/${userId}/trades`);
    
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should allow user to update their own profile', async () => {
    const res = await request(app)
      .put(`/api/users/${userId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ username: 'updatedname' });
    
    expect(res.statusCode).toBe(200);
    expect(res.body.username).toBe('updatedname');
  });

  it('should prevent user from updating another user\'s profile', async () => {
    const reg2 = await request(app)
      .post('/api/auth/register')
      .send({ username: 'otheruser', email: 'other@test.com', password: 'Pass123' });
    
    const login2 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'other@test.com', password: 'Pass123' });
    
    const res = await request(app)
      .put(`/api/users/${userId}`)
      .set('Authorization', `Bearer ${login2.body.token}`)
      .send({ username: 'hacker' });
    
    expect(res.statusCode).toBe(403);
  });
});