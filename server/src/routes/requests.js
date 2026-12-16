import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { body, query } from '../middleware/validate.js';
import { objectId } from '../validators/common.js';
import { inquirySchema, lookupSchema, inquiryAdminUpdate, listQuery } from '../validators/inquiry.js';
import { quoteSchema, guestProof, rescheduleSchema, adminBookingUpdate } from '../validators/quote.js';
import { assertCanAccess } from '../services/ownership.js';
import * as inquiries from '../services/inquiries.js';
import * as quotes from '../services/quotes.js';
import * as bookings from '../services/bookings.js';
import { Inquiry } from '../models/inquiry.js';
import createError from 'http-errors';

const admin = requireRole('admin');
const id = (req) => objectId.parse(req.params.id);
const actorOf = (req, kind) => ({ user: req.user, role: kind });

export function requestsRouter(limiter) {
  const r = Router();

  // ---- Inquiries (quote requests) ----
  r.post('/inquiries', limiter, body(inquirySchema), async (req, res) => {
    const inquiry = await inquiries.createInquiry(req.body, req.user);
    res.status(201).json({ inquiry });
  });

  r.get('/inquiries', requireAuth, query(listQuery), async (req, res) => {
    res.json({ inquiries: await inquiries.listInquiries(req.user, req.validQuery) });
  });

  // Guests look up their request with the reference code + email.
  r.post('/inquiries/lookup', limiter, body(lookupSchema), async (req, res) => {
    const inquiry = await Inquiry.findOne({ referenceCode: req.body.ref }).populate('service', 'name description');
    if (!inquiry) throw createError(404, 'We could not find that request');
    if (inquiry.customer) {
      // Requests made from an account are only visible after signing in.
      if (!req.user || String(req.user._id) !== String(inquiry.customer)) {
        throw createError(404, 'We could not find that request. If you made it from your account, sign in to see it.');
      }
    } else {
      assertCanAccess(req, inquiry, req.body);
    }
    res.json(await inquiries.getInquiryBundle(inquiry));
  });

  r.get('/inquiries/:id', requireAuth, async (req, res) => {
    const inquiry = await inquiries.findInquiry(id(req));
    assertCanAccess(req, inquiry);
    res.json(await inquiries.getInquiryBundle(inquiry));
  });

  r.patch('/inquiries/:id', admin, body(inquiryAdminUpdate), async (req, res) => {
    res.json({ inquiry: await inquiries.adminUpdateInquiry(id(req), req.body) });
  });

  r.post('/inquiries/:id/cancel', body(guestProof), async (req, res) => {
    const inquiry = await inquiries.findInquiry(id(req));
    assertCanAccess(req, inquiry, req.body);
    res.json({ inquiry: await inquiries.cancelInquiry(inquiry) });
  });

  // ---- Quotes ----
  r.post('/inquiries/:id/quote', admin, body(quoteSchema), async (req, res) => {
    const inquiry = await inquiries.findInquiry(id(req));
    res.status(201).json({ quote: await quotes.issueQuote(inquiry, req.user, req.body) });
  });

  r.get('/quotes', requireAuth, query(z.object({ status: z.enum(['pending', 'accepted', 'declined', 'withdrawn']).optional() })), async (req, res) => {
    res.json({ quotes: await quotes.listQuotes(req.user, req.validQuery) });
  });

  r.post('/quotes/:id/accept', body(guestProof), async (req, res) => {
    const { quote, inquiry } = await quotes.findQuote(id(req));
    const who = assertCanAccess(req, inquiry, req.body);
    if (who === 'admin') throw createError(403, 'Only the customer can accept a quote');
    res.status(201).json(await quotes.acceptQuote(quote, inquiry, actorOf(req, who)));
  });

  r.post('/quotes/:id/decline', body(guestProof), async (req, res) => {
    const { quote, inquiry } = await quotes.findQuote(id(req));
    const who = assertCanAccess(req, inquiry, req.body);
    if (who === 'admin') throw createError(403, 'Only the customer can decline a quote');
    res.json({ quote: await quotes.declineQuote(quote, inquiry) });
  });

  // ---- Bookings ----
  r.get('/bookings', requireAuth, query(z.object({
    status: z.enum(['requested', 'confirmed', 'completed', 'cancelled']).optional(),
    from: z.string().optional(), to: z.string().optional()
  })), async (req, res) => {
    res.json({ bookings: await bookings.listBookings(req.user, req.validQuery) });
  });

  r.post('/bookings/:id/reschedule', body(rescheduleSchema), async (req, res) => {
    const booking = await bookings.findBooking(id(req));
    const who = assertCanAccess(req, booking, req.body);
    if (who === 'admin') throw createError(403, 'Only the customer who booked can change the date');
    res.json({ booking: await bookings.reschedule(booking, req.body.moveDate, actorOf(req, who)) });
  });

  r.post('/bookings/:id/cancel', body(guestProof), async (req, res) => {
    const booking = await bookings.findBooking(id(req));
    const who = assertCanAccess(req, booking, req.body);
    res.json({ booking: await bookings.cancelBooking(booking, actorOf(req, who)) });
  });

  r.patch('/bookings/:id', admin, body(adminBookingUpdate), async (req, res) => {
    const booking = await bookings.findBooking(id(req));
    res.json({ booking: await bookings.adminSetStatus(booking, req.body.status, actorOf(req, 'admin')) });
  });

  return r;
}
