import { Router } from 'express';
import mongoose from 'mongoose';
import { authRouter } from './auth.js';
import { notFound } from '../middleware/errors.js';

export function apiRouter(config, limiter) {
  const r = Router();

  r.get('/health', (req, res) => {
    res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'up' : 'down' });
  });

  r.use('/auth', authRouter(limiter));
  r.use(notFound);
  return r;
}
