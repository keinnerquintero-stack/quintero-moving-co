import { readConfig } from './config/env.js';
import { connectDb, disconnectDb } from './config/db.js';
import { createLogger } from './config/logger.js';
import { createApp } from './app.js';

const config = readConfig();
const log = createLogger(config);

await connectDb(config.MONGO_URI);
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
