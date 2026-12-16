import { z } from 'zod';
import mongoose from 'mongoose';

export const objectId = z.string().refine((v) => mongoose.isValidObjectId(v), 'Invalid id');
export const email = z.string().trim().toLowerCase().email('Enter a valid email').max(254);
export const name = z.string().trim().min(1, 'Required').max(80);
// US phone numbers in any common format are normalized to +1 (XXX) XXX-XXXX.
export function formatUsPhone(value) {
  let d = String(value ?? '').replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('1')) d = d.slice(1);
  if (!/^[2-9]\d{9}$/.test(d)) return null;
  return `+1 (${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

export const phone = z.string().trim()
  .refine((v) => formatUsPhone(v) !== null, 'Enter a 10-digit US phone number')
  .transform((v) => formatUsPhone(v));
export const zip = z.string().trim().regex(/^\d{5}$/, 'Enter a 5-digit ZIP code');
