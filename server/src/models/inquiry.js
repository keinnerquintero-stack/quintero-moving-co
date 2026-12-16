import mongoose from 'mongoose';
import { DAY } from '../utils/dates.js';

export const SPECIAL_ITEMS = ['piano', 'safe', 'artwork', 'pool_table', 'hot_tub', 'gym_equipment', 'appliances'];

const address = new mongoose.Schema({
  street: { type: String, required: true, trim: true, maxlength: 120 },
  city: { type: String, required: true, trim: true, maxlength: 60 },
  state: { type: String, required: true, uppercase: true, match: /^[A-Z]{2}$/ },
  zip: { type: String, required: true, match: /^\d{5}$/ }
}, { _id: false });

const inquirySchema = new mongoose.Schema({
  referenceCode: { type: String, required: true, unique: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  contact: {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, required: true, trim: true, maxlength: 30 }
  },
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  pickup: { type: address, required: true },
  destination: { type: address, required: true },
  preferredDate: { type: String, required: true, match: DAY },
  rooms: { type: Number, required: true, min: 1, max: 15 },
  boxes: { type: Number, required: true, min: 0, max: 1000 },
  specialItems: [{ type: String, enum: SPECIAL_ITEMS }],
  notes: { type: String, trim: true, maxlength: 1000 },
  estimate: {
    lineItems: [{ _id: false, label: String, amount: Number }],
    total: Number
  },
  status: { type: String, enum: ['new', 'quoted', 'booked', 'closed', 'cancelled'], default: 'new', index: true }
}, { timestamps: true });

// One open request per person, pickup ZIP and day: blocks duplicates and
// double submissions at the database level, not just in the app.
inquirySchema.index(
  { 'contact.email': 1, 'pickup.zip': 1, preferredDate: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ['new', 'quoted', 'booked'] } }, name: 'one_open_inquiry' }
);

inquirySchema.set('toJSON', { versionKey: false });

export const Inquiry = mongoose.model('Inquiry', inquirySchema);
