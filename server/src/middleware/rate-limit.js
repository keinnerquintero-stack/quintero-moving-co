import { rateLimit } from 'express-rate-limit';

export function authLimiter(config) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: config.NODE_ENV === 'test' ? 1000 : 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: { status: 429, message: 'Too many attempts. Please try again in a few minutes.' } }
  });
}
