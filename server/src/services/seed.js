import { ServiceArea } from '../models/service-area.js';
import { Service } from '../models/service.js';
import { User } from '../models/user.js';
import { US_STATES } from '../utils/states.js';

export const STARTER_SERVICE = {
  name: 'Full-Service Move',
  description: 'Our crew packs, loads, transports and unloads your home. Includes furniture padding, basic disassembly and reassembly, and floor protection.',
  basePrice: 450,
  pricePerRoom: 180,
  pricePerBox: 4,
  interstateFee: 1200
};

export async function seedCatalog() {
  await ServiceArea.bulkWrite(US_STATES.map(([code, name]) => ({
    updateOne: { filter: { code }, update: { $setOnInsert: { code, name, active: true } }, upsert: true }
  })));
  await Service.updateOne({ name: STARTER_SERVICE.name }, { $setOnInsert: STARTER_SERVICE }, { upsert: true });
  return { areas: await ServiceArea.countDocuments(), services: await Service.countDocuments() };
}

export async function seedAdmin(email, password) {
  if (password.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters');
  let admin = await User.findOne({ email: email.toLowerCase() });
  if (!admin) admin = new User({ name: 'Administrator', email });
  admin.role = 'admin';
  await admin.setPassword(password);
  await admin.save();
  return admin;
}
