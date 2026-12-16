import { Router } from 'express';
import { body } from '../middleware/validate.js';
import { registerSchema, loginSchema } from '../validators/auth.js';
import { registerCustomer, authenticate } from '../services/auth.js';
import { startSession, endSession } from '../utils/session.js';
import { cookieName } from '../middleware/session.js';

export function authRouter(limiter) {
  const r = Router();

  r.post('/register', limiter, body(registerSchema), async (req, res) => {
    const user = await registerCustomer(req.body);
    await startSession(req, user._id);
    res.status(201).json({ user });
  });

  r.post('/login', limiter, body(loginSchema), async (req, res) => {
    const user = await authenticate(req.body);
    await startSession(req, user._id);
    res.json({ user });
  });

  r.post('/logout', async (req, res) => {
    await endSession(req);
    res.clearCookie(cookieName);
    res.status(204).end();
  });

  // 200 with user: null when signed out, so the client can check quietly.
  r.get('/me', (req, res) => res.json({ user: req.user ?? null }));

  return r;
}
