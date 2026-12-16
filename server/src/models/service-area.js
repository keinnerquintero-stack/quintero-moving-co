import mongoose from 'mongoose';

const serviceAreaSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, match: /^[A-Z]{2}$/ },
  name: { type: String, required: true, trim: true, maxlength: 60 },
  active: { type: Boolean, default: true },
  note: { type: String, trim: true, maxlength: 200 }
}, { timestamps: true });

export const ServiceArea = mongoose.model('ServiceArea', serviceAreaSchema);
