import { z } from 'zod';

export const createBookingSchema = z.object({
  quantity: z.number().int('Quantity must be an integer').min(1, 'Quantity must be at least 1'),
  useWallet: z.boolean().optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
