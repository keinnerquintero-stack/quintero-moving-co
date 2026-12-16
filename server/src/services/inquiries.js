import createError from 'http-errors';
import { Inquiry } from '../models/inquiry.js';
import { Quote } from '../models/quote.js';
import { Booking } from '../models/booking.js';
import { Service } from '../models/service.js';
import { MovingDate } from '../models/moving-date.js';
import { requireActiveArea } from './catalog.js';
import { estimate } from '../utils/pricing.js';
import { referenceCode } from '../utils/reference.js';
import { today, daysBetween } from '../utils/dates.js';

export async function assertBookableDay(date) {
  if (date <= today()) throw createError(400, 'Please choose a date after today');
  if (daysBetween(today(), date) > 365) throw createError(400, 'We book up to one year ahead');
  const rec = await MovingDate.findOne({ date });
  if (rec?.blackout) throw createError(409, 'We are not moving on that date. Please pick another day.');
  if (rec && rec.booked >= rec.capacity) throw createError(409, 'That date is fully booked. Please pick another day.');
}

export async function createInquiry(data, user) {
  await requireActiveArea(data.pickup.state);
  await requireActiveArea(data.destination.state);
  await assertBookableDay(data.preferredDate);

  const service = data.service
    ? await Service.findOne({ _id: data.service, active: true })
    : await Service.findOne({ active: true }).sort({ basePrice: -1 });
  if (!service) throw createError(400, 'That service is not available');

  const est = estimate(service, {
    rooms: data.rooms, boxes: data.boxes, specialItems: data.specialItems,
    pickupState: data.pickup.state, destinationState: data.destination.state
  });

  try {
    return await Inquiry.create({
      ...data,
      service: service._id,
      customer: user?._id,
      referenceCode: referenceCode(),
      estimate: est
    });
  } catch (err) {
    if (err?.code === 11000 && err.keyPattern?.['contact.email']) {
      throw createError(409, 'You already have an open request for that pickup and date');
    }
    throw err;
  }
}

export async function listInquiries(user, { status, q } = {}) {
  const filter = user.role === 'admin' ? {} : { customer: user._id };
  if (status) filter.status = status;
  if (q && user.role === 'admin') {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ referenceCode: rx }, { 'contact.name': rx }, { 'contact.email': rx }];
  }
  return Inquiry.find(filter).sort({ createdAt: -1 }).limit(200).populate('service', 'name');
}

export async function getInquiryBundle(inquiry) {
  const [quote, booking] = await Promise.all([
    Quote.findOne({ inquiry: inquiry._id }).sort({ createdAt: -1 }),
    Booking.findOne({ inquiry: inquiry._id })
  ]);
  return { inquiry, quote, booking };
}

export async function findInquiry(id) {
  const inquiry = await Inquiry.findById(id).populate('service', 'name description');
  if (!inquiry) throw createError(404, 'We could not find that request');
  return inquiry;
}

export async function adminUpdateInquiry(id, changes) {
  const inquiry = await findInquiry(id);
  if (changes.contact) Object.assign(inquiry.contact, changes.contact);
  for (const k of ['rooms', 'boxes', 'notes', 'status']) if (changes[k] !== undefined) inquiry[k] = changes[k];
  await inquiry.save();
  return inquiry;
}

export async function cancelInquiry(inquiry) {
  if (!['new', 'quoted'].includes(inquiry.status)) throw createError(409, 'This request can no longer be cancelled here');
  inquiry.status = 'cancelled';
  await inquiry.save();
  await Quote.updateMany({ inquiry: inquiry._id, status: 'pending' }, { status: 'withdrawn' });
  return inquiry;
}
