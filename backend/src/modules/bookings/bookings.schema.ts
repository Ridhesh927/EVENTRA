import { z } from 'zod';

export const createBookingSchema = z.object({
  quantity: z.number().int('Quantity must be an integer').min(1, 'Quantity must be at least 1'),
  useWallet: z.boolean().optional(),
  razorpayOrderId: z.string().optional(),
  razorpayPaymentId: z.string().optional(),
  razorpaySignature: z.string().optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
