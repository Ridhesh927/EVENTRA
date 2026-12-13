import { prisma } from '../../config/prisma.js';
import { createRazorpayOrder } from '../../lib/razorpay.js';
import { ApiError } from '../../utils/api-error.js';
import { bookingsRepository } from './bookings.repository.js';

export const bookingsService = {
  listForUser(userId: string) {
    return bookingsRepository.findByUserId(userId);
  },

  async createPaymentOrder(userId: string, eventId: string, quantity: number, useWallet = false) {
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) throw new ApiError(404, 'Event not found');
    if (event.eventDate <= new Date()) {
      throw new ApiError(400, 'Cannot book tickets for a past or started event');
    }
    if (event.availableSeats < quantity) {
      throw new ApiError(400, `Only ${event.availableSeats} seat(s) available`);
    }
    const totalPaise = event.pricePaise * quantity;
    let walletDeducted = 0;
    if (useWallet) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      walletDeducted = Math.min(user?.walletBalancePaise ?? 0, totalPaise);
    }
    const remainingPaise = totalPaise - walletDeducted;
    if (remainingPaise <= 0) {
      return { order: null, remainingPaise: 0 };
    }
    const order = await createRazorpayOrder(remainingPaise, `evt_${eventId.slice(0, 8)}_${Date.now()}`);
    return { order, remainingPaise };
  },

  book(
    userId: string,
    eventId: string,
    quantity: number,
    useWallet = false,
    payment?: { orderId?: string; paymentId?: string; signature?: string }
  ) {
    return bookingsRepository.createBookingTransactional(userId, eventId, quantity, useWallet, payment);
  },

  cancel(userId: string, bookingId: string) {
    return bookingsRepository.cancelBookingTransactional(userId, bookingId);
  },
};
