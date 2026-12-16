import { Router } from 'express';
import mongoose from 'mongoose';
import { authRouter } from './auth.js';
import { catalogRouter } from './catalog.js';
import { requestsRouter } from './requests.js';
import { adminRouter } from './admin.js';
import { accountRouter } from './account.js';
import { notFound } from '../middleware/errors.js';

export function apiRouter(config, limiter) {
  const r = Router();

  r.get('/health', (req, res) => {
    res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'up' : 'down' });
  });

  r.use('/auth', authRouter(limiter));
  r.use(catalogRouter());
  r.use(requestsRouter(limiter));
  r.use(accountRouter());
  r.use(adminRouter());
  r.use(notFound);
  return r;
}
