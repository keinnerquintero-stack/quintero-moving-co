import createError from 'http-errors';
import { User } from '../models/user.js';

// Loads the signed-in user (if any) from the session.
export async function loadUser(req, res, next) {
  req.user = req.session?.userId ? await User.findById(req.session.userId) : null;
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) return next(createError(401, 'Please sign in first'));
  next();
}

export const requireRole = (...allowed) => (req, res, next) => {
  if (!req.user) return next(createError(401, 'Please sign in first'));
  if (!allowed.includes(req.user.role)) return next(createError(403, 'You do not have access to this'));
  next();
};
