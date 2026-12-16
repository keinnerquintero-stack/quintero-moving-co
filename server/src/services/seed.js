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

export const DEMO_CUSTOMER = { name: 'Dana Demo', email: 'customer@quinteromoving.test', password: 'demo-customer-2026', phone: '+1 (555) 010-4242' };

// A demo customer with two sample requests so the dashboards are not empty.
export async function seedDemo() {
  const { Inquiry } = await import('../models/inquiry.js');
  const { createInquiry } = await import('./inquiries.js');
  const { addDays, today } = await import('../utils/dates.js');
  let user = await User.findOne({ email: DEMO_CUSTOMER.email });
  if (!user) {
    user = new User({ name: DEMO_CUSTOMER.name, email: DEMO_CUSTOMER.email, phone: DEMO_CUSTOMER.phone, role: 'customer' });
    await user.setPassword(DEMO_CUSTOMER.password);
    await user.save();
  }
  let created = 0;
  if (!(await Inquiry.exists({ customer: user._id }))) {
    const contact = { name: user.name, email: user.email, phone: user.phone };
    await createInquiry({
      contact, pickup: { street: '742 Evergreen Ter', city: 'Denver', state: 'CO', zip: '80202' },
      destination: { street: '31 Spooner St', city: 'Providence', state: 'RI', zip: '02903' },
      preferredDate: addDays(today(), 30), rooms: 4, boxes: 60, specialItems: ['piano'], notes: 'Third-floor walk-up at pickup.'
    }, user);
    await createInquiry({
      contact, pickup: { street: '12 Grimmauld Pl', city: 'Austin', state: 'TX', zip: '78701' },
      destination: { street: '221 Baker St', city: 'Houston', state: 'TX', zip: '77002' },
      preferredDate: addDays(today(), 45), rooms: 2, boxes: 25, specialItems: []
    }, user);
    created = 2;
  }
  return { email: DEMO_CUSTOMER.email, password: DEMO_CUSTOMER.password, created };
}
