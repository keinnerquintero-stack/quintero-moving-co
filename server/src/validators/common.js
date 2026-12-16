import { z } from 'zod';
import mongoose from 'mongoose';

export const objectId = z.string().refine((v) => mongoose.isValidObjectId(v), 'Invalid id');
export const email = z.string().trim().toLowerCase().email('Enter a valid email').max(254);
export const name = z.string().trim().min(1, 'Required').max(80);
export const phone = z.string().trim().regex(/^[0-9+()\-.\s]{7,20}$/, 'Enter a valid phone number');
export const zip = z.string().trim().regex(/^\d{5}$/, 'Enter a 5-digit ZIP code');
