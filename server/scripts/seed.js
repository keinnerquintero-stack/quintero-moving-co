// Seeds the 50 states + DC as service areas, the starter service, an admin
// account and (with SEED_DEMO=1) a demo customer with sample requests.
// Safe to run more than once. Reads ADMIN_EMAIL / ADMIN_PASSWORD from .env.
import { readConfig } from '../src/config/env.js';
import { connectDb, disconnectDb } from '../src/config/db.js';
import { seedCatalog, seedAdmin, seedDemo } from '../src/services/seed.js';

const config = readConfig();
await connectDb(config.MONGO_URI);
const summary = await seedCatalog();
console.log(`Service areas: ${summary.areas}, services: ${summary.services}`);
if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  const admin = await seedAdmin(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
  console.log(`Admin ready: ${admin.email}`);
} else {
  console.log('Skipped admin (set ADMIN_EMAIL and ADMIN_PASSWORD in .env to create one)');
}
if (process.env.SEED_DEMO === '1') {
  const demo = await seedDemo();
  console.log(`Demo customer ready: ${demo.email} / ${demo.password} (${demo.created} sample requests added)`);
}
await disconnectDb();
