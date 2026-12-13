import { afterAll, beforeEach, describe, expect, it } from '@jest/globals';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../../src/app.js';
import { env } from '../../src/config/env.js';
import { prisma } from '../../src/config/prisma.js';
import { resetBookingRateLimiter } from '../../src/middleware/rate-limit.js';

describe('Bookings API & Concurrency', () => {
  let user1Token: string;
  let user2Token: string;
  let futureEventId: string;
  let pastEventId: string;

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const u1 = await prisma.user.create({
      data: { name: 'User 1', email: 'u1@book.com', passwordHash: 'hash', role: 'USER' },
    });
    const u2 = await prisma.user.create({
      data: { name: 'User 2', email: 'u2@book.com', passwordHash: 'hash', role: 'USER' },
    });

    user1Token = jwt.sign({ sub: u1.id, email: u1.email, role: 'USER' }, env.JWT_SECRET, {
      expiresIn: '1h',
    });
    user2Token = jwt.sign({ sub: u2.id, email: u2.email, role: 'USER' }, env.JWT_SECRET, {
      expiresIn: '1h',
    });

    const future = await prisma.event.create({
      data: {
        code: 'FUT-01',
        title: 'Future Concert',
        venue: 'Bengaluru',
        category: 'Concert',
        eventDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        pricePaise: 100000,
        totalSeats: 10,
        availableSeats: 10,
      },
    });
    futureEventId = future.id;

    const past = await prisma.event.create({
      data: {
        code: 'PAST-01',
        title: 'Past Concert',
        venue: 'Mumbai',
        category: 'Concert',
        eventDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
        pricePaise: 100000,
        totalSeats: 10,
        availableSeats: 10,
      },
    });
    pastEventId = past.id;
  });

  afterAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  it('books tickets, snapshots price, decrements inventory, and lists user bookings', async () => {
    const res = await request(app)
      .post(`/api/events/${futureEventId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ quantity: 2 });

    expect(res.status).toBe(201);
    expect(res.body.booking).toMatchObject({
      quantity: 2,
      priceAtBookingPaise: 100000,
      totalPaise: 200000,
      status: 'CONFIRMED',
    });

    const eventAfter = await prisma.event.findUnique({ where: { id: futureEventId } });
    expect(eventAfter?.availableSeats).toBe(8);

    const myBookings = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user1Token}`);
    expect(myBookings.status).toBe(200);
    expect(myBookings.body.bookings).toHaveLength(1);
  });

  it('rejects invalid quantities, insufficient seats, and past events', async () => {
    const zero = await request(app)
      .post(`/api/events/${futureEventId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ quantity: 0 });
    expect(zero.status).toBe(400);

    const decimal = await request(app)
      .post(`/api/events/${futureEventId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ quantity: 1.5 });
    expect(decimal.status).toBe(400);

    const tooMany = await request(app)
      .post(`/api/events/${futureEventId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ quantity: 99 });
    expect(tooMany.status).toBe(400);

    const past = await request(app)
      .post(`/api/events/${pastEventId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ quantity: 1 });
    expect(past.status).toBe(400);
  });

  it('cancels own booking once, restores seats, and blocks other users or double cancel', async () => {
    const booked = await request(app)
      .post(`/api/events/${futureEventId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ quantity: 3 });
    const bookingId = booked.body.booking.id as string;

    const otherUser = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user2Token}`);
    expect(otherUser.status).toBe(403);

    const cancelled = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.booking.status).toBe('CANCELLED');

    const eventAfter = await prisma.event.findUnique({ where: { id: futureEventId } });
    expect(eventAfter?.availableSeats).toBe(10);

    const doubleCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(doubleCancel.status).toBe(400);
  });

  it('prevents overselling under concurrent booking requests', async () => {
    await prisma.event.update({
      where: { id: futureEventId },
      data: { availableSeats: 3, totalSeats: 3 },
    });

    const requests = Array.from({ length: 5 }, () =>
      request(app)
        .post(`/api/events/${futureEventId}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ quantity: 2 })
    );

    const responses = await Promise.all(requests);
    const successes = responses.filter((r) => r.status === 201);
    const failures = responses.filter((r) => r.status === 400);

    expect(successes).toHaveLength(1);
    expect(failures).toHaveLength(4);

    const eventAfter = await prisma.event.findUnique({ where: { id: futureEventId } });
    expect(eventAfter?.availableSeats).toBe(1);
  });

  it('rate-limits repeated booking attempts for the same event with 429', async () => {
    process.env.ENABLE_RATE_LIMIT_IN_TEST = 'true';
    resetBookingRateLimiter();

    try {
      for (let i = 0; i < 3; i++) {
        const res = await request(app)
          .post(`/api/events/${futureEventId}/book`)
          .set('Authorization', `Bearer ${user1Token}`)
          .send({ quantity: 1 });
        expect(res.status).toBe(201);
      }

      const blocked = await request(app)
        .post(`/api/events/${futureEventId}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ quantity: 1 });
      expect(blocked.status).toBe(429);
    } finally {
      delete process.env.ENABLE_RATE_LIMIT_IN_TEST;
      resetBookingRateLimiter();
    }
  });
});
