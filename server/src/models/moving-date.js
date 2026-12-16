import mongoose from 'mongoose';
import { DAY } from '../utils/dates.js';

// Only days that differ from the default (custom capacity, blackout, or
// days with bookings) are stored. Every other day uses DEFAULT_CAPACITY.
export const DEFAULT_CAPACITY = 3;

const movingDateSchema = new mongoose.Schema({
  date: { type: String, required: true, unique: true, match: DAY },
  capacity: { type: Number, min: 0, max: 50, default: DEFAULT_CAPACITY },
  booked: { type: Number, min: 0, default: 0 },
  blackout: { type: Boolean, default: false },
  note: { type: String, trim: true, maxlength: 200 }
}, { timestamps: true });

movingDateSchema.virtual('available').get(function available() {
  return !this.blackout && this.booked < this.capacity;
});
movingDateSchema.set('toJSON', { virtuals: true, versionKey: false });

export const MovingDate = mongoose.model('MovingDate', movingDateSchema);
