import { z } from 'zod';
import { email, name, phone } from './common.js';

export const registerSchema = z.object({
  name,
  email,
  phone: phone.optional(),
  password: z.string().min(10, 'Use at least 10 characters').max(128)
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Required').max(128)
});
