import createError from 'http-errors';
import { STATUS_CODES } from 'node:http';
import { ZodError } from 'zod';

export function notFound(req, res, next) {
  next(createError(404, 'Route not found'));
}

// Centralized error handler: one JSON shape, friendly messages,
// and no internal details leaked to the client.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let status = Number.isInteger(err?.status) && err.status >= 400 && err.status < 600 ? err.status : 500;
  let message = STATUS_CODES[status] ?? 'Request failed';
  let details;

  if (err instanceof ZodError) {
    status = 400;
    message = 'Please check the highlighted fields';
    details = err.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
  } else if (err?.type === 'entity.parse.failed') {
    status = 400; message = 'Malformed request body';
  } else if (err?.code === 11000) {
    status = 409; message = 'That record already exists';
  } else if (err?.name === 'ValidationError') {
    status = 400; message = 'Invalid record';
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err?.name === 'CastError') {
    status = 400; message = 'Invalid identifier';
  } else if (createError.isHttpError(err) && err.expose) {
    message = err.message;
    if (Array.isArray(err.details)) details = err.details;
  }

  if (status >= 500) req.log?.error({ err }, 'Request failed');
  res.set('Cache-Control', 'no-store');
  res.status(status).json({ error: { status, message, ...(details && { details }) } });
}
