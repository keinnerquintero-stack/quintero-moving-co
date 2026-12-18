import createError from 'http-errors';
import { ServiceArea } from '../models/service-area.js';
import { Service } from '../models/service.js';
import { MovingDate, DEFAULT_CAPACITY } from '../models/moving-date.js';
import { addDays, today } from '../utils/dates.js';

export const listAreas = (filter = {}) => ServiceArea.find(filter).sort({ name: 1 });

export async function updateArea(code, changes) {
  const area = await ServiceArea.findOneAndUpdate({ code: code.toUpperCase() }, changes, { returnDocument: 'after', runValidators: true });
  if (!area) throw createError(404, 'Service area not found');
  return area;
}

export async function requireActiveArea(code) {
  const area = await ServiceArea.findOne({ code: code.toUpperCase() });
  if (!area) throw createError(400, 'We do not recognize that state');
  if (!area.active) throw createError(400, `Sorry, we are not booking moves from ${area.name} right now`);
  return area;
}

export const listServices = (filter = {}) => Service.find(filter).sort({ basePrice: -1, name: 1 });

export async function updateService(id, changes) {
  const service = await Service.findByIdAndUpdate(id, changes, { returnDocument: 'after', runValidators: true });
  if (!service) throw createError(404, 'Service not found');
  return service;
}

// Returns every day in the range with its availability, filling in
// defaults for days that have no stored record.
export async function availability(from, to) {
  const stored = await MovingDate.find({ date: { $gte: from, $lte: to } });
  const byDay = new Map(stored.map((d) => [d.date, d]));
  const first = today();
  const days = [];
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const rec = byDay.get(d);
    const capacity = rec?.capacity ?? DEFAULT_CAPACITY;
    const booked = rec?.booked ?? 0;
    const blackout = rec?.blackout ?? false;
    const past = d <= first;
    days.push({ date: d, capacity, booked, blackout, note: rec?.note, available: !past && !blackout && booked < capacity });
  }
  return days;
}

export async function updateDate(date, changes) {
  const rec = await MovingDate.findOneAndUpdate({ date }, { $set: changes }, { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true });
  if (rec.capacity < rec.booked) throw createError(409, `${rec.booked} moves are already booked that day`);
  return rec;
}

// Atomically claims one slot; fails if the day is full or blacked out.
export async function reserveSlot(date) {
  await MovingDate.updateOne({ date }, { $setOnInsert: { capacity: DEFAULT_CAPACITY, booked: 0, blackout: false } }, { upsert: true });
  const rec = await MovingDate.findOneAndUpdate(
    { date, blackout: false, $expr: { $lt: ['$booked', '$capacity'] } },
    { $inc: { booked: 1 } },
    { returnDocument: 'after' }
  );
  if (!rec) throw createError(409, 'That moving date is no longer available. Please pick another day.');
  return rec;
}

export async function releaseSlot(date) {
  await MovingDate.updateOne({ date, booked: { $gt: 0 } }, { $inc: { booked: -1 } });
}
