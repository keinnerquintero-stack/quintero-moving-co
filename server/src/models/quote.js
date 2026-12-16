import mongoose from 'mongoose';

const quoteSchema = new mongoose.Schema({
  inquiry: { type: mongoose.Schema.Types.ObjectId, ref: 'Inquiry', required: true, index: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  lineItems: [{ _id: false, label: { type: String, required: true, maxlength: 80 }, amount: { type: Number, required: true, min: 0 } }],
  total: { type: Number, required: true, min: 0 },
  moveDate: { type: String, required: true },
  validUntil: { type: String, required: true },
  message: { type: String, trim: true, maxlength: 1000 },
  status: { type: String, enum: ['pending', 'accepted', 'declined', 'withdrawn'], default: 'pending', index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  respondedAt: Date
}, { timestamps: true });

// Only one live quote per inquiry.
quoteSchema.index({ inquiry: 1 }, { unique: true, partialFilterExpression: { status: { $in: ['pending', 'accepted'] } }, name: 'one_live_quote' });
quoteSchema.set('toJSON', { versionKey: false });

export const Quote = mongoose.model('Quote', quoteSchema);
