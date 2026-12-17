import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { setupApp, client, createAdmin, signIn } from './helpers/setup.js';
import { SERVICES, seedCatalog } from '../src/services/seed.js';
import { addDays, today } from '../src/utils/dates.js';

describe('catalog: service areas, services, moving dates', () => {
  let ctx, admin, customer;
  before(async () => {
    ctx = await setupApp();
    await seedCatalog();
    await createAdmin();
    admin = await signIn(ctx.app, 'admin@example.com', 'admin-password-123');
    customer = client(ctx.app);
    await customer.post('/api/auth/register').send({ name: 'Cy', email: 'cy@example.com', password: 'customer-pw-1' });
  });
  after(() => ctx.teardown());

  it('seeds 50 states plus DC, all active, and is idempotent', async () => {
    await seedCatalog();
    const res = await client(ctx.app).get('/api/service-areas');
    assert.equal(res.body.areas.length, 51);
    assert.ok(res.body.areas.every((a) => a.active));
  });

  it('lets an admin switch a state off, and hides it from the active list', async () => {
    const res = await admin.patch('/api/service-areas/hi').send({ active: false, note: 'Coming soon' });
    assert.equal(res.status, 200);
    assert.equal(res.body.area.active, false);
    const active = await client(ctx.app).get('/api/service-areas?active=true');
    assert.equal(active.body.areas.length, 50);
  });

  it('forbids customers and guests from changing service areas', async () => {
    assert.equal((await customer.patch('/api/service-areas/TX').send({ active: false })).status, 403);
    assert.equal((await client(ctx.app).patch('/api/service-areas/TX').send({ active: false })).status, 401);
  });

  it('returns 404 for an unknown state', async () => {
    assert.equal((await admin.patch('/api/service-areas/ZZ').send({ active: false })).status, 404);
  });

  it('lists the seeded services publicly and lets admins add and edit services', async () => {
    const list = await client(ctx.app).get('/api/services');
    assert.equal(list.body.services.length, SERVICES.length);
    const created = await admin.post('/api/services').send({
      name: 'Packing Only', description: 'We pack, you move.', basePrice: 150, pricePerRoom: 90, pricePerBox: 3, interstateFee: 0
    });
    assert.equal(created.status, 201);
    const off = await admin.patch(`/api/services/${created.body.service._id}`).send({ active: false });
    assert.equal(off.body.service.active, false);
    assert.equal((await client(ctx.app).get('/api/services')).body.services.length, SERVICES.length);
    assert.equal((await admin.get('/api/services?all=true')).body.services.length, SERVICES.length + 1);
  });

  it('rejects negative prices', async () => {
    const res = await admin.post('/api/services').send({
      name: 'Bad', description: 'x', basePrice: -1, pricePerRoom: 0, pricePerBox: 0, interstateFee: 0
    });
    assert.equal(res.status, 400);
  });

  it('shows availability with defaults, past days unavailable', async () => {
    const from = addDays(today(), -1);
    const to = addDays(today(), 5);
    const res = await client(ctx.app).get(`/api/moving-dates?from=${from}&to=${to}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.days.length, 7);
    assert.equal(res.body.days[0].available, false);
    assert.equal(res.body.days[1].available, false); // today
    assert.equal(res.body.days[2].available, true);
    assert.equal(res.body.days[2].capacity, 3);
  });

  it('lets an admin black out a day', async () => {
    const d = addDays(today(), 3);
    const res = await admin.patch(`/api/moving-dates/${d}`).send({ blackout: true, note: 'Holiday' });
    assert.equal(res.status, 200);
    const days = (await client(ctx.app).get(`/api/moving-dates?from=${d}&to=${d}`)).body.days;
    assert.equal(days[0].available, false);
    assert.equal(days[0].note, 'Holiday');
  });

  it('rejects impossible dates and oversized ranges', async () => {
    assert.equal((await client(ctx.app).get('/api/moving-dates?from=2027-02-30&to=2027-03-01')).status, 400);
    assert.equal((await client(ctx.app).get('/api/moving-dates?from=2027-01-01&to=2027-12-31')).status, 400);
    assert.equal((await admin.patch('/api/moving-dates/2027-13-01').send({ capacity: 1 })).status, 400);
  });
});
