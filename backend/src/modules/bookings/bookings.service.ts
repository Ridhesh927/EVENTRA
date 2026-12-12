import { bookingsRepository } from './bookings.repository.js';

export const bookingsService = {
  listForUser(userId: string) {
    return bookingsRepository.findByUserId(userId);
  },

  book(userId: string, eventId: string, quantity: number) {
    return bookingsRepository.createBookingTransactional(userId, eventId, quantity);
  },

  cancel(userId: string, bookingId: string) {
    return bookingsRepository.cancelBookingTransactional(userId, bookingId);
  },
};
