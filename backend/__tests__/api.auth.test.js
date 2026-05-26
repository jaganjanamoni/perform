const request = require('supertest');
const bcrypt = require('bcryptjs');

process.env.NODE_ENV = 'test';

const adminUser = {
  id: 1,
  username: 'admin',
  password: bcrypt.hashSync('admin123', 10),
  created_at: new Date().toISOString(),
};

const mockDb = {
  prepare: jest.fn((sql) => {
    if (sql.includes('SELECT * FROM users WHERE username = ?')) {
      return { get: (username) => (username === 'admin' ? adminUser : undefined) };
    }
    if (sql.includes('SELECT id, username, created_at FROM users WHERE id = ?')) {
      return { get: (id) => (Number(id) === adminUser.id ? { id: adminUser.id, username: adminUser.username, created_at: adminUser.created_at } : undefined) };
    }
    if (sql.includes('UPDATE users SET password = ? WHERE id = ?')) {
      return { run: () => ({ changes: 1 }) };
    }
    return { get: () => undefined, run: () => ({ changes: 0 }) };
  }),
};

jest.mock('../config/database', () => mockDb);

const app = require('../server');

describe('Auth API coverage', () => {
  it('allows default admin to login', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'admin123' });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toMatchObject({ username: 'admin' });
  });

  it('rejects login when username or password is missing', async () => {
    const res = await request(app).post('/api/auth/login').send({ username: 'admin' });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Username and password are required');
  });

  it('rejects login with invalid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'wrong-password' });

    expect(res.statusCode).toBe(401);
    expect(res.body.error).toBe('Invalid credentials');
  });

  it('returns current user when token is valid', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'admin123' });

    const token = loginRes.body.token;
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(meRes.statusCode).toBe(200);
    expect(meRes.body.success).toBe(true);
    expect(meRes.body.user).toHaveProperty('username', 'admin');
  });

  it('rejects /api/auth/me without token', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.statusCode).toBe(401);
    expect(res.body.error).toBe('Authentication required');
  });
});
