import { readConfig } from './config/env.js';
import { connectDb, disconnectDb } from './config/db.js';
import { createLogger } from './config/logger.js';
import { createApp } from './app.js';

const config = readConfig();
const log = createLogger(config);

await connectDb(config.MONGO_URI);

// Hosts without a shell (such as Render's free plan) cannot run `npm run seed`,
// so SEED_ON_START=1 runs the same safe, repeatable seed when the server boots.
if (process.env.SEED_ON_START === '1') {
  const { seedCatalog, seedAdmin, seedDemo } = await import('./services/seed.js');
  const summary = await seedCatalog();
  log.info(`Seeded ${summary.areas} service areas and ${summary.services} services`);
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const admin = await seedAdmin(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
    log.info(`Admin ready: ${admin.email}`);
  }
  if (process.env.SEED_DEMO === '1') await seedDemo();
}
const server = createApp(config, { log }).listen(config.PORT, () => {
  log.info(`API listening on port ${config.PORT}`);
});

async function shutdown() {
  server.close();
  await disconnectDb();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
