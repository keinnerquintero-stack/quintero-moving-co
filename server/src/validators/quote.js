import { z } from 'zod';
import { day } from './catalog.js';
import { email } from './common.js';

export const quoteSchema = z.object({
  lineItems: z.array(z.object({
    label: z.string().trim().min(1).max(80),
    amount: z.coerce.number().min(0).max(100000)
  })).min(1).max(20).optional(),
  moveDate: day.optional(),
  validDays: z.coerce.number().int().min(1).max(60).default(14),
  message: z.string().trim().max(1000).optional()
});

// Guests prove ownership with their reference code + email.
export const guestProof = z.object({
  ref: z.string().trim().toUpperCase().optional(),
  email: email.optional()
});

export const rescheduleSchema = guestProof.extend({ moveDate: day });

export const adminBookingUpdate = z.object({
  status: z.enum(['confirmed', 'completed', 'cancelled'])
});
