import mongoose from 'mongoose';

const historySchema = new mongoose.Schema({
  at: { type: Date, default: Date.now },
  by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  byRole: { type: String, enum: ['customer', 'admin', 'guest'] },
  action: { type: String, required: true },
  from: String,
  to: String
}, { _id: false });

const bookingSchema = new mongoose.Schema({
  referenceCode: { type: String, required: true, index: true },
  inquiry: { type: mongoose.Schema.Types.ObjectId, ref: 'Inquiry', required: true, unique: true },
  quote: { type: mongoose.Schema.Types.ObjectId, ref: 'Quote', required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  contactEmail: { type: String, required: true, lowercase: true },
  moveDate: { type: String, required: true, index: true },
  total: { type: Number, required: true },
  status: { type: String, enum: ['requested', 'confirmed', 'completed', 'cancelled'], default: 'requested', index: true },
  history: [historySchema]
}, { timestamps: true });

bookingSchema.set('toJSON', { versionKey: false });

export const Booking = mongoose.model('Booking', bookingSchema);
