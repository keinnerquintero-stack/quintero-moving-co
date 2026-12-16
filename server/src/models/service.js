import mongoose from 'mongoose';

const money = { type: Number, required: true, min: 0, max: 100000 };

const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true, maxlength: 80 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  basePrice: money,
  pricePerRoom: money,
  pricePerBox: money,
  interstateFee: money,
  active: { type: Boolean, default: true }
}, { timestamps: true });

export const Service = mongoose.model('Service', serviceSchema);
