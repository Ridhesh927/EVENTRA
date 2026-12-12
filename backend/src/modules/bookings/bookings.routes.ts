import { Router } from 'express';
import { requireAuth } from '../../middleware/authenticate.js';
import { validateBody } from '../../middleware/validate.js';
import { bookingsController } from './bookings.controller.js';
import { createBookingSchema } from './bookings.schema.js';

export const bookingsRouter = Router();

bookingsRouter.post(
  '/events/:id/book',
  requireAuth,
  validateBody(createBookingSchema),
  bookingsController.book
);
bookingsRouter.get('/bookings/me', requireAuth, bookingsController.listMine);
bookingsRouter.post('/bookings/:id/cancel', requireAuth, bookingsController.cancel);
