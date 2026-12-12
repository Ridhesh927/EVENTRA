import { z } from 'zod';

export const createEventSchema = z.object({
  code: z.string().trim().min(2).max(50),
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().optional(),
  venue: z.string().trim().min(2).max(200),
  category: z.string().trim().min(2).max(100),
  eventDate: z.coerce.date(),
  pricePaise: z.number().int().nonnegative(),
  totalSeats: z.number().int().positive(),
});

export const updateEventSchema = z.object({
  title: z.string().trim().min(2).max(200).optional(),
  description: z.string().trim().optional(),
  venue: z.string().trim().min(2).max(200).optional(),
  category: z.string().trim().min(2).max(100).optional(),
  eventDate: z.coerce.date().optional(),
  pricePaise: z.number().int().nonnegative().optional(),
});

export const addSeatsSchema = z.object({
  seats: z.number().int().positive(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type AddSeatsInput = z.infer<typeof addSeatsSchema>;
