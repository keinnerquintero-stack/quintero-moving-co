import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { setupApp, client, createAdmin, signIn } from './helpers/setup.js';

describe('auth', () => {
  let ctx;
  before(async () => { ctx = await setupApp(); });
  after(() => ctx.teardown());

  it('reports health', async () => {
    const res = await client(ctx.app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.db, 'up');
  });

  it('registers a customer, never an admin, and starts a session', async () => {
    const c = client(ctx.app);
    const res = await c.post('/api/auth/register')
      .send({ name: 'Ana', email: 'ANA@example.com ', password: 'long-enough-pw', role: 'admin' });
    assert.equal(res.status, 201);
    assert.equal(res.body.user.role, 'customer');
    assert.equal(res.body.user.email, 'ana@example.com');
    assert.equal(res.body.user.passwordHash, undefined);
    const me = await c.get('/api/auth/me');
    assert.equal(me.status, 200);
    assert.equal(me.body.user.email, 'ana@example.com');
  });

  it('rejects a duplicate email', async () => {
    const res = await client(ctx.app).post('/api/auth/register')
      .send({ name: 'Ana 2', email: 'ana@example.com', password: 'long-enough-pw' });
    assert.equal(res.status, 409);
  });

  it('returns field errors for invalid input', async () => {
    const res = await client(ctx.app).post('/api/auth/register')
      .send({ name: '', email: 'nope', password: 'short' });
    assert.equal(res.status, 400);
    const fields = res.body.error.details.map((d) => d.field).sort();
    assert.deepEqual(fields, ['email', 'name', 'password']);
  });

  it('rejects a wrong password with a generic message', async () => {
    const res = await client(ctx.app).post('/api/auth/login')
      .send({ email: 'ana@example.com', password: 'wrong-password' });
    assert.equal(res.status, 401);
    assert.equal(res.body.error.message, 'Email or password is incorrect');
  });

  it('logs in and out', async () => {
    const c = await signIn(ctx.app, 'ana@example.com', 'long-enough-pw');
    assert.equal((await c.get('/api/auth/me')).status, 200);
    assert.equal((await c.post('/api/auth/logout')).status, 204);
    assert.equal((await c.get('/api/auth/me')).body.user, null);
  });

  it('blocks state-changing requests without the app header', async () => {
    const res = await client(ctx.app).raw.post('/api/auth/login')
      .send({ email: 'ana@example.com', password: 'long-enough-pw' });
    assert.equal(res.status, 403);
  });

  it('lets a seeded admin sign in with the admin role', async () => {
    await createAdmin();
    const c = await signIn(ctx.app, 'admin@example.com', 'admin-password-123');
    const me = await c.get('/api/auth/me');
    assert.equal(me.body.user.role, 'admin');
  });

  it('returns JSON 404 for unknown API routes', async () => {
    const res = await client(ctx.app).get('/api/nope');
    assert.equal(res.status, 404);
    assert.equal(res.body.error.message, 'Route not found');
  });
});
