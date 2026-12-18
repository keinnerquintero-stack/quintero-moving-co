import createError from 'http-errors';
import { Quote } from '../models/quote.js';
import { Booking } from '../models/booking.js';
import { Inquiry } from '../models/inquiry.js';
import { addDays, today } from '../utils/dates.js';
import { assertBookableDay } from './inquiries.js';
import { reserveSlot, releaseSlot } from './catalog.js';

export async function issueQuote(inquiry, admin, { lineItems, moveDate, validDays, message }) {
  if (inquiry.status !== 'new') throw createError(409, 'This request already has a quote or is closed');
  const items = lineItems ?? inquiry.estimate.lineItems.map(({ label, amount }) => ({ label, amount }));
  const total = Math.round(items.reduce((s, l) => s + l.amount, 0) * 100) / 100;
  const date = moveDate ?? inquiry.preferredDate;
  await assertBookableDay(date);
  const quote = await Quote.create({
    inquiry: inquiry._id,
    customer: inquiry.customer,
    lineItems: items,
    total,
    moveDate: date,
    validUntil: addDays(today(), validDays),
    message,
    createdBy: admin._id
  });
  inquiry.status = 'quoted';
  await inquiry.save();
  return quote;
}

export async function findQuote(id) {
  const quote = await Quote.findById(id);
  if (!quote) throw createError(404, 'We could not find that quote');
  const inquiry = await Inquiry.findById(quote.inquiry);
  return { quote, inquiry };
}

// Accepting a quote creates the booking and claims a slot on the moving day.
export async function acceptQuote(quote, inquiry, actor) {
  if (quote.status !== 'pending') throw createError(409, 'This quote is no longer open');
  if (quote.validUntil < today()) throw createError(409, 'This quote has expired. Please request a new one.');
  await reserveSlot(quote.moveDate);
  // Flip status atomically so a double click cannot accept twice.
  const updated = await Quote.findOneAndUpdate({ _id: quote._id, status: 'pending' }, { status: 'accepted', respondedAt: new Date() }, { returnDocument: 'after' });
  if (!updated) { await releaseSlot(quote.moveDate); throw createError(409, 'This quote is no longer open'); }
  const booking = await Booking.create({
    referenceCode: inquiry.referenceCode,
    inquiry: inquiry._id,
    quote: quote._id,
    customer: inquiry.customer,
    contactEmail: inquiry.contact.email,
    moveDate: quote.moveDate,
    total: quote.total,
    history: [{ by: actor.user?._id, byRole: actor.role, action: 'requested', to: quote.moveDate }]
  });
  inquiry.status = 'booked';
  await inquiry.save();
  return { quote: updated, booking };
}

export async function declineQuote(quote, inquiry) {
  if (quote.status !== 'pending') throw createError(409, 'This quote is no longer open');
  quote.status = 'declined';
  quote.respondedAt = new Date();
  await quote.save();
  inquiry.status = 'closed';
  await inquiry.save();
  return quote;
}

export function listQuotes(user, { status } = {}) {
  const filter = user.role === 'admin' ? {} : { customer: user._id };
  if (status) filter.status = status;
  return Quote.find(filter).sort({ createdAt: -1 }).limit(200).populate('inquiry', 'referenceCode contact pickup destination');
}
