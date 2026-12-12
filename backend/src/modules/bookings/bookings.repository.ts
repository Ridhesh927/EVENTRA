import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/api-error.js';

export const bookingsRepository = {
  findByUserId(userId: string) {
    return prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: 'desc' },
    });
  },

  async createBookingTransactional(userId: string, eventId: string, quantity: number) {
    return prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event) {
        throw new ApiError(404, 'Event not found');
      }
      if (event.eventDate <= new Date()) {
        throw new ApiError(400, 'Cannot book tickets for a past or started event');
      }

      // Atomic conditional decrement prevents overselling under concurrency
      const updated = await tx.event.updateMany({
        where: {
          id: eventId,
          availableSeats: { gte: quantity },
        },
        data: {
          availableSeats: { decrement: quantity },
        },
      });

      if (updated.count === 0) {
        throw new ApiError(400, 'Insufficient available seats');
      }

      const priceAtBookingPaise = event.pricePaise;
      const totalPaise = priceAtBookingPaise * quantity;

      return tx.booking.create({
        data: {
          userId,
          eventId,
          quantity,
          priceAtBookingPaise,
          totalPaise,
          status: 'CONFIRMED',
        },
      });
    });
  },

  async cancelBookingTransactional(userId: string, bookingId: string) {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { event: true },
      });

      if (!booking) {
        throw new ApiError(404, 'Booking not found');
      }
      if (booking.userId !== userId) {
        throw new ApiError(403, 'You can only cancel your own bookings');
      }
      if (booking.event.eventDate <= new Date()) {
        throw new ApiError(400, 'Cannot cancel booking after event has started');
      }

      // Atomic conditional status transition prevents double-cancellation
      const cancelled = await tx.booking.updateMany({
        where: {
          id: bookingId,
          status: 'CONFIRMED',
        },
        data: {
          status: 'CANCELLED',
          cancelledAt: new Date(),
        },
      });

      if (cancelled.count === 0) {
        throw new ApiError(400, 'Booking is already cancelled');
      }

      await tx.event.update({
        where: { id: booking.eventId },
        data: { availableSeats: { increment: booking.quantity } },
      });

      return tx.booking.findUnique({ where: { id: bookingId } });
    });
  },
};
