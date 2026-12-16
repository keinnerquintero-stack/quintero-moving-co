import { z } from 'zod';
import { isRealDay } from '../utils/dates.js';

export const day = z.string().refine(isRealDay, 'Use a real date in YYYY-MM-DD format');

export const areaUpdateSchema = z.object({
  active: z.boolean().optional(),
  note: z.string().trim().max(200).optional()
}).refine((v) => Object.keys(v).length > 0, 'Nothing to update');

const money = z.coerce.number().min(0).max(100000);

export const serviceSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(1000),
  basePrice: money,
  pricePerRoom: money,
  pricePerBox: money,
  interstateFee: money,
  active: z.boolean().optional()
});

export const serviceUpdateSchema = serviceSchema.partial()
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');

export const dateRangeQuery = z.object({ from: day, to: day })
  .refine((v) => v.from <= v.to, { message: 'from must be before to', path: ['to'] })
  .refine((v) => (new Date(v.to) - new Date(v.from)) / 86400000 <= 120, { message: 'Range is limited to 120 days', path: ['to'] });

export const dateUpdateSchema = z.object({
  capacity: z.coerce.number().int().min(0).max(50).optional(),
  blackout: z.boolean().optional(),
  note: z.string().trim().max(200).optional()
}).refine((v) => Object.keys(v).length > 0, 'Nothing to update');
