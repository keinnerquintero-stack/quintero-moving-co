import pino from 'pino';
import { pinoHttp } from 'pino-http';

export function createLogger(config) {
  return pino({
    level: config.NODE_ENV === 'test' ? 'silent' : config.LOG_LEVEL,
    redact: ['req.headers.cookie', 'res.headers["set-cookie"]', '*.password']
  });
}

export const requestLogger = (logger) => pinoHttp({ logger });
