import { z } from 'zod';

// Validate environment variables once at startup so a bad .env fails fast
// instead of breaking at request time.
const secret = z.string().min(32, 'must be at least 32 characters')
  .refine((s) => !s.startsWith('replace-'), 'generate a random value');

export function readConfig(env = process.env) {
  return z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    MONGO_URI: z.string().min(1),
    SESSION_SECRET: secret,
    LOG_LEVEL: z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal', 'silent']).default('info'),
    TRUST_PROXY: z.enum(['0', '1']).default('0'),
    CLIENT_DIST: z.string().optional()
  }).parse(env);
}
