import { bookingsRepository } from './bookings.repository.js';

export const bookingsService = {
  listForUser(userId: string) {
    return bookingsRepository.findByUserId(userId);
  },

  book(userId: string, eventId: string, quantity: number, useWallet = false) {
    return bookingsRepository.createBookingTransactional(userId, eventId, quantity, useWallet);
  },

  cancel(userId: string, bookingId: string) {
    return bookingsRepository.cancelBookingTransactional(userId, bookingId);
  },
};
