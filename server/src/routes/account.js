import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { body } from '../middleware/validate.js';
import { name, phone } from '../validators/common.js';

// Customers maintain their own contact details.
export function accountRouter() {
  const r = Router();
  r.patch('/account', requireAuth, body(z.object({ name, phone }).partial()
    .refine((v) => Object.keys(v).length > 0, 'Nothing to update')), async (req, res) => {
    Object.assign(req.user, req.body);
    await req.user.save();
    res.json({ user: req.user });
  });
  return r;
}
