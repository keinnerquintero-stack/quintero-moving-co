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

// Full-Service Move keeps the highest base price so it stays the default
// service when a quote request does not name one.
export const SERVICES = [
  STARTER_SERVICE,
  { name: 'Local Move', description: 'A crew and truck for moves within the same state, from studio apartments to family homes. Ideal when you are packed and ready to go.', basePrice: 300, pricePerRoom: 140, pricePerBox: 3, interstateFee: 900 },
  { name: 'Long-Distance Move', description: 'State-to-state moves with one crew from pickup to delivery, a dedicated coordinator and a guaranteed delivery window.', basePrice: 400, pricePerRoom: 190, pricePerBox: 4, interstateFee: 1400 },
  { name: 'Packing and Unpacking', description: 'We bring boxes, tape and wrap and pack room by room, then unpack and set up the kitchen and bedrooms at your new home.', basePrice: 250, pricePerRoom: 150, pricePerBox: 6, interstateFee: 1200 },
  { name: 'Specialty Item Moving', description: 'Pianos, safes, gun cabinets, artwork, pool tables and hot tubs, each with its own handling plan, equipment and padding.', basePrice: 350, pricePerRoom: 60, pricePerBox: 3, interstateFee: 900 },
  { name: 'Labor-Only Moving Help', description: 'You bring the truck or container, our movers load or unload it. Perfect for rental trucks and portable storage units.', basePrice: 180, pricePerRoom: 90, pricePerBox: 2, interstateFee: 0 },
  { name: 'Apartment and Small Moves', description: 'Studios, one-bedroom apartments and dorm rooms, with elevator and stair handling included and flexible same-week dates.', basePrice: 220, pricePerRoom: 120, pricePerBox: 3, interstateFee: 800 },
];

export async function seedCatalog() {
  await ServiceArea.bulkWrite(US_STATES.map(([code, name]) => ({
    updateOne: { filter: { code }, update: { $setOnInsert: { code, name, active: true } }, upsert: true }
  })));
  await Service.bulkWrite(SERVICES.map((svc) => ({
    updateOne: { filter: { name: svc.name }, update: { $setOnInsert: svc }, upsert: true }
  })));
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
