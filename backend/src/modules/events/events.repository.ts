import type { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma.js';
import type { CreateEventInput, UpdateEventInput } from './events.schema.js';

export interface EventSearchFilters {
  q?: string | undefined;
  category?: string | undefined;
  venue?: string | undefined;
  fromDate?: Date | undefined;
  toDate?: Date | undefined;
  minPrice?: number | undefined;
  maxPrice?: number | undefined;
}

export const eventsRepository = {
  findAll() {
    return prisma.event.findMany({ orderBy: { eventDate: 'asc' } });
  },

  findById(id: string) {
    return prisma.event.findUnique({ where: { id } });
  },

  findByCode(code: string) {
    return prisma.event.findUnique({ where: { code } });
  },

  create(data: CreateEventInput) {
    return prisma.event.create({
      data: {
        code: data.code,
        title: data.title,
        description: data.description ?? null,
        venue: data.venue,
        category: data.category,
        eventDate: data.eventDate,
        pricePaise: data.pricePaise,
        totalSeats: data.totalSeats,
        availableSeats: data.totalSeats,
      },
    });
  },

  update(id: string, data: UpdateEventInput) {
    const updateData: Prisma.EventUpdateInput = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.venue !== undefined) updateData.venue = data.venue;
    if (data.category !== undefined) updateData.category = data.category;
    if (data.eventDate !== undefined) updateData.eventDate = data.eventDate;
    if (data.pricePaise !== undefined) updateData.pricePaise = data.pricePaise;

    return prisma.event.update({
      where: { id },
      data: updateData,
    });
  },

  async deleteWithRefunds(id: string) {
    return prisma.$transaction(async (tx) => {
      const confirmedBookings = await tx.booking.findMany({
        where: { eventId: id, status: 'CONFIRMED' },
      });

      for (const booking of confirmedBookings) {
        await tx.user.update({
          where: { id: booking.userId },
          data: { walletBalancePaise: { increment: booking.totalPaise } },
        });
      }

      await tx.booking.deleteMany({ where: { eventId: id } });
      return tx.event.delete({ where: { id } });
    });
  },

  addSeats(id: string, seats: number) {
    return prisma.event.update({
      where: { id },
      data: {
        totalSeats: { increment: seats },
        availableSeats: { increment: seats },
      },
    });
  },

  search(filters: EventSearchFilters) {
    const where: Prisma.EventWhereInput = {};

    if (filters.q) {
      where.OR = [
        { title: { contains: filters.q, mode: 'insensitive' } },
        { venue: { contains: filters.q, mode: 'insensitive' } },
      ];
    }
    if (filters.category) {
      where.category = { equals: filters.category, mode: 'insensitive' };
    }
    if (filters.venue) {
      where.venue = { contains: filters.venue, mode: 'insensitive' };
    }
    if (filters.fromDate || filters.toDate) {
      where.eventDate = {};
      if (filters.fromDate) where.eventDate.gte = filters.fromDate;
      if (filters.toDate) where.eventDate.lte = filters.toDate;
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.pricePaise = {};
      if (filters.minPrice !== undefined) where.pricePaise.gte = filters.minPrice;
      if (filters.maxPrice !== undefined) where.pricePaise.lte = filters.maxPrice;
    }

    return prisma.event.findMany({ where, orderBy: { eventDate: 'asc' } });
  },
};
