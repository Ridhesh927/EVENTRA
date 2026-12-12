import { afterAll, beforeEach, describe, expect, it } from '@jest/globals';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../../src/app.js';
import { env } from '../../src/config/env.js';
import { prisma } from '../../src/config/prisma.js';

describe('Auth & Authorization', () => {
  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  describe('POST /api/auth/register', () => {
    it('registers a new USER and never exposes passwordHash', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(201);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toMatchObject({
        name: 'Alice',
        email: 'alice@example.com',
        role: 'USER',
      });
      expect(res.body.user.passwordHash).toBeUndefined();
    });

    it('ignores client-supplied role and always assigns USER', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Bob',
        email: 'bob@example.com',
        password: 'Password123!',
        role: 'ADMIN',
      });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('USER');
    });

    it('rejects duplicate email with 409', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice 2',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(409);
    });

    it('rejects invalid registration input with 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'A',
        email: 'not-an-email',
        password: '123',
      });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'Password123!',
      });
    });

    it('logs in with valid credentials and returns JWT', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'alice@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(200);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user.email).toBe('alice@example.com');
      expect(res.body.user.passwordHash).toBeUndefined();
    });

    it('rejects incorrect password with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'alice@example.com',
        password: 'WrongPassword!',
      });

      expect(res.status).toBe(401);
    });

    it('rejects unknown email with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(401);
    });
  });

  describe('JWT & Role Middleware', () => {
    it('returns 401 when token is missing, invalid, or expired', async () => {
      const missing = await request(app).get('/api/auth/me');
      expect(missing.status).toBe(401);

      const invalid = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.token.here');
      expect(invalid.status).toBe(401);

      const expiredToken = jwt.sign(
        { sub: 'user-1', email: 'a@b.com', role: 'USER' },
        env.JWT_SECRET,
        { expiresIn: -10 }
      );
      const expired = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${expiredToken}`);
      expect(expired.status).toBe(401);
    });

    it('returns 403 for USER on admin-only route and 200 for ADMIN', async () => {
      const userRes = await request(app).post('/api/auth/register').send({
        name: 'Regular User',
        email: 'user@example.com',
        password: 'Password123!',
      });

      const forbidden = await request(app)
        .get('/api/auth/admin-check')
        .set('Authorization', `Bearer ${userRes.body.token}`);
      expect(forbidden.status).toBe(403);

      const adminUser = await prisma.user.create({
        data: {
          name: 'Admin User',
          email: 'admin@example.com',
          passwordHash: 'hash',
          role: 'ADMIN',
        },
      });
      const adminToken = jwt.sign(
        { sub: adminUser.id, email: adminUser.email, role: 'ADMIN' },
        env.JWT_SECRET,
        { expiresIn: '1h' }
      );

      const allowed = await request(app)
        .get('/api/auth/admin-check')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(allowed.status).toBe(200);
    });
  });
});
