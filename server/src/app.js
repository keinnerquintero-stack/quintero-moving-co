import express from 'express';
import helmet from 'helmet';
import path from 'node:path';
import { createLogger, requestLogger } from './config/logger.js';
import { sessionMiddleware } from './middleware/session.js';
import { requireAppHeader } from './middleware/csrf.js';
import { loadUser } from './middleware/auth.js';
import { authLimiter } from './middleware/rate-limit.js';
import { errorHandler } from './middleware/errors.js';
import { apiRouter } from './routes/api.js';

export function createApp(config, { log = createLogger(config) } = {}) {
  const app = express();
  app.disable('x-powered-by');
  if (config.TRUST_PROXY === '1') app.set('trust proxy', 1);

  app.use(requestLogger(log));
  app.use(helmet());
  app.use(express.json({ limit: '50kb' }));

  app.use('/api', sessionMiddleware(config), requireAppHeader, loadUser, apiRouter(config, authLimiter(config)));

  // In production the Express server also serves the built React app.
  if (config.CLIENT_DIST) {
    const dist = path.resolve(config.CLIENT_DIST);
    app.use(express.static(dist, { index: false }));
    app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
