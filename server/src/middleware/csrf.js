import createError from 'http-errors';

// The React client sends this header on every request. Browsers do not let a
// cross-site form or image set custom headers, so together with SameSite=lax
// cookies this blocks cross-site request forgery on state-changing routes.
const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);

export function requireAppHeader(req, res, next) {
  if (SAFE.has(req.method) || req.get('X-Requested-With') === 'fetch') return next();
  next(createError(403, 'Missing request header'));
}
