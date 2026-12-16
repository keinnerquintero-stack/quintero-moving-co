import { z } from 'zod';
import { email, name, phone, zip, objectId } from './common.js';
import { day } from './catalog.js';
import { SPECIAL_ITEMS } from '../models/inquiry.js';

const address = z.object({
  street: z.string().trim().min(3, 'Enter a street address').max(120),
  city: z.string().trim().min(2, 'Enter a city').max(60),
  state: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, 'Pick a state'),
  zip
});

export const inquirySchema = z.object({
  contact: z.object({ name, email, phone }),
  service: objectId.optional(),
  pickup: address,
  destination: address,
  preferredDate: day,
  rooms: z.coerce.number().int().min(1, 'At least 1 room').max(15),
  boxes: z.coerce.number().int().min(0).max(1000),
  specialItems: z.array(z.enum(SPECIAL_ITEMS)).max(SPECIAL_ITEMS.length).default([]),
  notes: z.string().trim().max(1000).optional()
}).refine(
  (v) => `${v.pickup.street}|${v.pickup.zip}`.toLowerCase() !== `${v.destination.street}|${v.destination.zip}`.toLowerCase(),
  { message: 'Pickup and destination must be different', path: ['destination', 'street'] }
);

export const lookupSchema = z.object({
  ref: z.string().trim().toUpperCase().regex(/^QMC-[A-Z0-9]{8}$/, 'Enter your reference code'),
  email
});

// What an admin may correct on an inquiry (contact details and move size).
export const inquiryAdminUpdate = z.object({
  contact: z.object({ name, email, phone }).partial().optional(),
  rooms: z.coerce.number().int().min(1).max(15).optional(),
  boxes: z.coerce.number().int().min(0).max(1000).optional(),
  notes: z.string().trim().max(1000).optional(),
  status: z.enum(['closed']).optional()
}).refine((v) => Object.keys(v).length > 0, 'Nothing to update');

export const listQuery = z.object({
  status: z.enum(['new', 'quoted', 'booked', 'closed', 'cancelled']).optional(),
  q: z.string().trim().max(80).optional()
});
