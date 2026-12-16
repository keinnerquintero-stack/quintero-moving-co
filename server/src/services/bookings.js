import createError from 'http-errors';
import { Booking } from '../models/booking.js';
import { Inquiry } from '../models/inquiry.js';
import { assertBookableDay } from './inquiries.js';
import { reserveSlot, releaseSlot } from './catalog.js';
import { daysBetween, today } from '../utils/dates.js';

export async function findBooking(id) {
  const booking = await Booking.findById(id);
  if (!booking) throw createError(404, 'We could not find that booking');
  return booking;
}

export function listBookings(user, { status, from, to } = {}) {
  const filter = user.role === 'admin' ? {} : { customer: user._id };
  if (status) filter.status = status;
  if (from || to) filter.moveDate = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
  return Booking.find(filter).sort({ moveDate: 1 }).limit(300).populate('inquiry', 'contact pickup destination rooms boxes');
}

function assertChangeable(booking) {
  if (!['requested', 'confirmed'].includes(booking.status)) throw createError(409, 'This booking can no longer be changed');
  if (daysBetween(today(), booking.moveDate) < 2) throw createError(409, 'Changes within 48 hours of the move need a phone call');
}

// Only the original requester can move the date (admins confirm or cancel).
export async function reschedule(booking, moveDate, actor) {
  assertChangeable(booking);
  if (moveDate === booking.moveDate) throw createError(400, 'That is already your moving date');
  await assertBookableDay(moveDate);
  await reserveSlot(moveDate);
  await releaseSlot(booking.moveDate);
  booking.history.push({ by: actor.user?._id, byRole: actor.role, action: 'rescheduled', from: booking.moveDate, to: moveDate });
  booking.moveDate = moveDate;
  booking.status = 'requested'; // needs the admin to confirm the new day
  await booking.save();
  return booking;
}

export async function cancelBooking(booking, actor) {
  assertChangeable(booking);
  return setStatus(booking, 'cancelled', actor);
}

const ADMIN_TRANSITIONS = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: []
};

export async function adminSetStatus(booking, status, actor) {
  if (!ADMIN_TRANSITIONS[booking.status].includes(status)) {
    throw createError(409, `A ${booking.status} booking cannot be marked ${status}`);
  }
  return setStatus(booking, status, actor);
}

async function setStatus(booking, status, actor) {
  const from = booking.status;
  if (status === 'cancelled') {
    await releaseSlot(booking.moveDate);
    await Inquiry.updateOne({ _id: booking.inquiry }, { status: 'cancelled' });
  }
  booking.history.push({ by: actor.user?._id, byRole: actor.role, action: status, from, to: status });
  booking.status = status;
  await booking.save();
  return booking;
}
