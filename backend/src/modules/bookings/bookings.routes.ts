import { Router } from 'express';
import { requireAuth } from '../../middleware/authenticate.js';
import { bookingRateLimiter } from '../../middleware/rate-limit.js';
import { validateBody } from '../../middleware/validate.js';
import { bookingsController } from './bookings.controller.js';
import { createBookingSchema } from './bookings.schema.js';

export const bookingsRouter = Router();

bookingsRouter.post(
  '/events/:id/payment-order',
  requireAuth,
  validateBody(createBookingSchema),
  bookingsController.createPaymentOrder
);
bookingsRouter.post(
  '/events/:id/book',
  requireAuth,
  bookingRateLimiter,
  validateBody(createBookingSchema),
  bookingsController.book
);
bookingsRouter.get('/bookings/me', requireAuth, bookingsController.listMine);
bookingsRouter.post('/bookings/:id/cancel', requireAuth, bookingRateLimiter, bookingsController.cancel);
