// Seeds the 50 states + DC as service areas, the starter service, and an
// admin account. Safe to run more than once.
//   ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run seed
import { readConfig } from '../src/config/env.js';
import { connectDb, disconnectDb } from '../src/config/db.js';
import { seedCatalog, seedAdmin } from '../src/services/seed.js';

const config = readConfig();
await connectDb(config.MONGO_URI);
const summary = await seedCatalog();
console.log(`Service areas: ${summary.areas}, services: ${summary.services}`);
if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  const admin = await seedAdmin(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
  console.log(`Admin ready: ${admin.email}`);
} else {
  console.log('Skipped admin (set ADMIN_EMAIL and ADMIN_PASSWORD to create one)');
}
await disconnectDb();
