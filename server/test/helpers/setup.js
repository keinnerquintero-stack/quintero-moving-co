import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import request from 'supertest';
import { readConfig } from '../../src/config/env.js';
import { connectDb } from '../../src/config/db.js';
import { createApp } from '../../src/app.js';
import { User } from '../../src/models/user.js';

// Each test file gets its own throwaway database on the MongoDB server
// named by TEST_MONGO_URI (defaults to a local mongod).
export async function setupApp() {
  const base = process.env.TEST_MONGO_URI ?? 'mongodb://127.0.0.1:27017';
  const dbName = `movers_test_${randomBytes(4).toString('hex')}`;
  const config = readConfig({
    NODE_ENV: 'test',
    MONGO_URI: `${base}/${dbName}`,
    SESSION_SECRET: randomBytes(32).toString('hex')
  });
  await connectDb(config.MONGO_URI);
  await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes()));
  const app = createApp(config);
  return {
    app,
    async teardown() {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
  };
}

// A supertest agent keeps cookies between requests, like a browser.
export function client(app) {
  const agent = request.agent(app);
  const withHeader = (m) => (url) => agent[m](url).set('X-Requested-With', 'fetch');
  return { get: withHeader('get'), post: withHeader('post'), patch: withHeader('patch'), put: withHeader('put'), delete: withHeader('delete'), raw: agent };
}

export async function createAdmin(overrides = {}) {
  const admin = new User({ name: 'Admin', email: 'admin@example.com', role: 'admin', ...overrides });
  await admin.setPassword('admin-password-123');
  await admin.save();
  return admin;
}

export async function signIn(app, email, password) {
  const c = client(app);
  const res = await c.post('/api/auth/login').send({ email, password });
  if (res.status !== 200) throw new Error(`login failed: ${res.status}`);
  return c;
}
