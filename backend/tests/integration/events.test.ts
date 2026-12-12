import { afterAll, beforeEach, describe, expect, it } from '@jest/globals';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../../src/app.js';
import { env } from '../../src/config/env.js';
import { prisma } from '../../src/config/prisma.js';

describe('Events API', () => {
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const admin = await prisma.user.create({
      data: { name: 'Admin', email: 'admin@events.com', passwordHash: 'hash', role: 'ADMIN' },
    });
    const user = await prisma.user.create({
      data: { name: 'User', email: 'user@events.com', passwordHash: 'hash', role: 'USER' },
    });

    adminToken = jwt.sign({ sub: admin.id, email: admin.email, role: 'ADMIN' }, env.JWT_SECRET, {
      expiresIn: '1h',
    });
    userToken = jwt.sign({ sub: user.id, email: user.email, role: 'USER' }, env.JWT_SECRET, {
      expiresIn: '1h',
    });
  });

  afterAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  const validEvent = {
    code: 'EVT-001',
    title: 'Midnight Synthwave',
    description: 'Live electronic concert',
    venue: 'Indiranagar Arena, Bengaluru',
    category: 'Concert',
    eventDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    pricePaise: 149900,
    totalSeats: 100,
  };

  it('allows ADMIN to create an event and rejects USER / unauthenticated', async () => {
    const unauth = await request(app).post('/api/events').send(validEvent);
    expect(unauth.status).toBe(401);

    const forbidden = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send(validEvent);
    expect(forbidden.status).toBe(403);

    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEvent);
    expect(created.status).toBe(201);
    expect(created.body.event).toMatchObject({
      code: 'EVT-001',
      title: 'Midnight Synthwave',
      availableSeats: 100,
    });
  });

  it('rejects duplicate event code with 409 and invalid body with 400', async () => {
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEvent);

    const dup = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEvent);
    expect(dup.status).toBe(409);

    const invalid = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'X' });
    expect(invalid.status).toBe(400);
  });

  it('lists and searches events publicly', async () => {
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEvent);

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        ...validEvent,
        code: 'EVT-002',
        title: 'TDD Summit',
        venue: 'HICC Hyderabad',
        category: 'Conference',
        pricePaise: 249900,
      });

    const list = await request(app).get('/api/events');
    expect(list.status).toBe(200);
    expect(list.body.events).toHaveLength(2);

    const search = await request(app).get('/api/events/search?q=TDD&category=Conference&minPrice=200000');
    expect(search.status).toBe(200);
    expect(search.body.events).toHaveLength(1);
    expect(search.body.events[0].code).toBe('EVT-002');
  });

  it('allows ADMIN to update, add seats, and delete an event', async () => {
    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEvent);
    const id = created.body.event.id as string;

    const updated = await request(app)
      .put(`/api/events/${id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Midnight Synthwave Deluxe' });
    expect(updated.status).toBe(200);
    expect(updated.body.event.title).toBe('Midnight Synthwave Deluxe');

    const seats = await request(app)
      .post(`/api/events/${id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 25 });
    expect(seats.status).toBe(200);
    expect(seats.body.event.availableSeats).toBe(125);
    expect(seats.body.event.totalSeats).toBe(125);

    const deleted = await request(app)
      .delete(`/api/events/${id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleted.status).toBe(200);
  });
});
