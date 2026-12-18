import { Router } from 'express';
import { z } from 'zod';
import createError from 'http-errors';
import { requireRole } from '../middleware/auth.js';
import { body, query } from '../middleware/validate.js';
import { objectId, name, email, phone } from '../validators/common.js';
import { User } from '../models/user.js';
import { Inquiry } from '../models/inquiry.js';
import { Quote } from '../models/quote.js';
import { Booking } from '../models/booking.js';
import { today, addDays } from '../utils/dates.js';

export function adminRouter() {
  const r = Router();
  const admin = requireRole('admin');

  r.get('/admin/summary', admin, async (req, res) => {
    const t = today();
    const [newInquiries, pendingQuotes, requestedBookings, upcoming, customers] = await Promise.all([
      Inquiry.countDocuments({ status: 'new' }),
      Quote.countDocuments({ status: 'pending' }),
      Booking.countDocuments({ status: 'requested' }),
      Booking.find({ status: { $in: ['requested', 'confirmed'] }, moveDate: { $gte: t, $lte: addDays(t, 14) } })
        .sort({ moveDate: 1 }).limit(10).populate('inquiry', 'contact pickup destination'),
      User.countDocuments({ role: 'customer' })
    ]);
    res.json({ newInquiries, pendingQuotes, requestedBookings, customers, upcoming });
  });

  // Contact management: registered customers plus guest contacts from inquiries.
  r.get('/customers', admin, query(z.object({ q: z.string().trim().max(80).optional() })), async (req, res) => {
    const filter = { role: 'customer' };
    if (req.validQuery.q) {
      const rx = new RegExp(req.validQuery.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
    }
    const customers = await User.find(filter).sort({ createdAt: -1 }).limit(200).lean();
    const counts = await Inquiry.aggregate([
      { $match: { customer: { $in: customers.map((c) => c._id) } } },
      { $group: { _id: '$customer', n: { $sum: 1 } } }
    ]);
    const byId = new Map(counts.map((c) => [String(c._id), c.n]));
    res.json({ customers: customers.map(({ passwordHash, __v, ...c }) => ({ ...c, inquiries: byId.get(String(c._id)) ?? 0 })) });
  });

  r.patch('/customers/:id', admin, body(z.object({ name, email, phone }).partial()
    .refine((v) => Object.keys(v).length > 0, 'Nothing to update')), async (req, res) => {
    const user = await User.findOneAndUpdate({ _id: objectId.parse(req.params.id), role: 'customer' }, req.body, { returnDocument: 'after', runValidators: true });
    if (!user) throw createError(404, 'Customer not found');
    res.json({ customer: user });
  });

  return r;
}
