import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { setupApp, client, createAdmin, signIn } from './helpers/setup.js';
import { seedCatalog } from '../src/services/seed.js';
import { addDays, today } from '../src/utils/dates.js';

const day = (n) => addDays(today(), n);
const request = (overrides = {}) => ({
  contact: { name: 'Gia Guest', email: 'gia@example.com', phone: '(555) 010-2000' },
  pickup: { street: '100 Main St', city: 'Austin', state: 'TX', zip: '73301' },
  destination: { street: '9 Ocean Ave', city: 'San Diego', state: 'CA', zip: '92101' },
  preferredDate: day(20),
  rooms: 3,
  boxes: 40,
  specialItems: ['piano'],
  ...overrides
});

describe('quote request to booking flow', () => {
  let ctx, admin, cust, other, guestInquiry, guestQuote, guestBooking;

  before(async () => {
    ctx = await setupApp();
    await seedCatalog();
    await createAdmin();
    admin = await signIn(ctx.app, 'admin@example.com', 'admin-password-123');
    cust = client(ctx.app);
    await cust.post('/api/auth/register').send({ name: 'Cam', email: 'cam@example.com', password: 'customer-pw-1' });
    other = client(ctx.app);
    await other.post('/api/auth/register').send({ name: 'Oz', email: 'oz@example.com', password: 'customer-pw-2' });
  });
  after(() => ctx.teardown());

  it('a guest gets an instant estimate and a reference code', async () => {
    const res = await client(ctx.app).post('/api/inquiries').send(request());
    assert.equal(res.status, 201, JSON.stringify(res.body));
    guestInquiry = res.body.inquiry;
    assert.match(guestInquiry.referenceCode, /^QMC-[A-Z0-9]{8}$/);
    // 450 base + 3*180 rooms + 40*4 boxes + 1200 interstate + 150 piano
    assert.equal(guestInquiry.estimate.total, 2500);
    assert.equal(guestInquiry.status, 'new');
    assert.equal(guestInquiry.customer, undefined);
    assert.equal(guestInquiry.contact.phone, '+1 (555) 010-2000');
  });

  it('normalizes phone formats and rejects non-US numbers', async () => {
    const { formatUsPhone } = await import('../src/validators/common.js');
    assert.equal(formatUsPhone('407.555.1234'), '+1 (407) 555-1234');
    assert.equal(formatUsPhone('+1 407 555 1234'), '+1 (407) 555-1234');
    assert.equal(formatUsPhone('14075551234'), '+1 (407) 555-1234');
    assert.equal(formatUsPhone('555-1234'), null);
    assert.equal(formatUsPhone('1075551234'), null);
    const res = await client(ctx.app).post('/api/inquiries').send(request({ contact: { name: 'P', email: 'p@example.com', phone: '12345' } }));
    assert.equal(res.status, 400);
    assert.ok(res.body.error.details.some((d) => d.field === 'contact.phone'));
  });

  it('rejects a duplicate open request for the same email, pickup and date', async () => {
    const res = await client(ctx.app).post('/api/inquiries').send(request());
    assert.equal(res.status, 409);
  });

  it('rejects past dates, same pickup and destination, and inactive states', async () => {
    assert.equal((await client(ctx.app).post('/api/inquiries').send(request({ preferredDate: day(-3) }))).status, 400);
    assert.equal((await client(ctx.app).post('/api/inquiries').send(request({ preferredDate: day(0) }))).status, 400);
    const same = request({ contact: { name: 'S', email: 's@example.com', phone: '5550100000' } });
    same.destination = { ...same.pickup };
    assert.equal((await client(ctx.app).post('/api/inquiries').send(same)).status, 400);
    await admin.patch('/api/service-areas/AK').send({ active: false });
    const ak = request({ contact: { name: 'A', email: 'a@example.com', phone: '5550100000' }, pickup: { street: '1 Ice Rd', city: 'Juneau', state: 'AK', zip: '99801' } });
    const res = await client(ctx.app).post('/api/inquiries').send(ak);
    assert.equal(res.status, 400);
    assert.match(res.body.error.message, /Alaska/);
  });

  it('rejects requests on a blacked-out day', async () => {
    await admin.patch(`/api/moving-dates/${day(25)}`).send({ blackout: true });
    const res = await client(ctx.app).post('/api/inquiries').send(request({ preferredDate: day(25), contact: { name: 'B', email: 'b@example.com', phone: '5550100000' } }));
    assert.equal(res.status, 409);
  });

  it('lets a guest look up their request only with the right email', async () => {
    const ok = await client(ctx.app).post('/api/inquiries/lookup').send({ ref: guestInquiry.referenceCode, email: 'GIA@example.com' });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.inquiry._id, guestInquiry._id);
    const bad = await client(ctx.app).post('/api/inquiries/lookup').send({ ref: guestInquiry.referenceCode, email: 'x@example.com' });
    assert.equal(bad.status, 404);
  });

  it('only admins can see all inquiries and issue quotes', async () => {
    assert.equal((await cust.get('/api/inquiries')).body.inquiries.length, 0);
    assert.ok((await admin.get('/api/inquiries')).body.inquiries.length >= 1);
    assert.equal((await cust.post(`/api/inquiries/${guestInquiry._id}/quote`).send({})).status, 403);
    const res = await admin.post(`/api/inquiries/${guestInquiry._id}/quote`).send({
      lineItems: [{ label: 'Full-service move, 3 rooms', amount: 2200 }, { label: 'Piano handling', amount: 200 }],
      message: 'Thanks for choosing us!'
    });
    assert.equal(res.status, 201, JSON.stringify(res.body));
    guestQuote = res.body.quote;
    assert.equal(guestQuote.total, 2400);
    assert.equal(guestQuote.moveDate, day(20));
    assert.equal((await admin.post(`/api/inquiries/${guestInquiry._id}/quote`).send({})).status, 409);
  });

  it('admins cannot accept for the customer; strangers get 404', async () => {
    assert.equal((await admin.post(`/api/quotes/${guestQuote._id}/accept`).send({})).status, 403);
    assert.equal((await other.post(`/api/quotes/${guestQuote._id}/accept`).send({})).status, 404);
    assert.equal((await client(ctx.app).post(`/api/quotes/${guestQuote._id}/accept`).send({ ref: guestInquiry.referenceCode, email: 'nope@example.com' })).status, 404);
  });

  it('the guest accepts the quote, which books the date once', async () => {
    const proof = { ref: guestInquiry.referenceCode, email: 'gia@example.com' };
    const res = await client(ctx.app).post(`/api/quotes/${guestQuote._id}/accept`).send(proof);
    assert.equal(res.status, 201, JSON.stringify(res.body));
    guestBooking = res.body.booking;
    assert.equal(guestBooking.status, 'requested');
    assert.equal(guestBooking.moveDate, day(20));
    assert.equal((await client(ctx.app).post(`/api/quotes/${guestQuote._id}/accept`).send(proof)).status, 409);
    const days = (await client(ctx.app).get(`/api/moving-dates?from=${day(20)}&to=${day(20)}`)).body.days;
    assert.equal(days[0].booked, 1);
  });

  it('admin confirms, and invalid status jumps are refused', async () => {
    assert.equal((await admin.patch(`/api/bookings/${guestBooking._id}`).send({ status: 'completed' })).status, 409);
    const res = await admin.patch(`/api/bookings/${guestBooking._id}`).send({ status: 'confirmed' });
    assert.equal(res.status, 200);
    assert.equal(res.body.booking.status, 'confirmed');
    assert.equal(res.body.booking.history.at(-1).byRole, 'admin');
  });

  it('only the original requester can reschedule, which frees the old slot', async () => {
    assert.equal((await admin.post(`/api/bookings/${guestBooking._id}/reschedule`).send({ moveDate: day(30) })).status, 403);
    assert.equal((await other.post(`/api/bookings/${guestBooking._id}/reschedule`).send({ moveDate: day(30) })).status, 404);
    const res = await client(ctx.app).post(`/api/bookings/${guestBooking._id}/reschedule`)
      .send({ ref: guestInquiry.referenceCode, email: 'gia@example.com', moveDate: day(30) });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.booking.moveDate, day(30));
    assert.equal(res.body.booking.status, 'requested');
    const days = (await client(ctx.app).get(`/api/moving-dates?from=${day(20)}&to=${day(30)}`)).body.days;
    assert.equal(days[0].booked, 0);
    assert.equal(days.at(-1).booked, 1);
  });

  it('a full day cannot be over-booked', async () => {
    await admin.patch(`/api/moving-dates/${day(40)}`).send({ capacity: 1 });
    const make = async (email) => {
      const inq = (await cust.post('/api/inquiries').send(request({ preferredDate: day(40), contact: { name: 'Cam', email, phone: '5550100000' } }))).body.inquiry;
      return (await admin.post(`/api/inquiries/${inq._id}/quote`).send({})).body.quote;
    };
    const q1 = await make('cam@example.com');
    const q2 = await make('cam2@example.com');
    assert.equal((await cust.post(`/api/quotes/${q1._id}/accept`).send({})).status, 201);
    const res = await cust.post(`/api/quotes/${q2._id}/accept`).send({});
    assert.equal(res.status, 409);
  });

  it('a signed-in customer sees only their own records', async () => {
    const mine = (await cust.get('/api/inquiries')).body.inquiries;
    assert.equal(mine.length, 2);
    assert.equal((await other.get('/api/inquiries')).body.inquiries.length, 0);
    assert.equal((await other.get(`/api/inquiries/${mine[0]._id}`)).status, 404);
    assert.equal((await cust.get('/api/bookings')).body.bookings.length, 1);
    assert.equal((await other.get('/api/bookings')).body.bookings.length, 0);
  });

  it('a customer can decline a quote, closing the request', async () => {
    const inq = (await cust.post('/api/inquiries').send(request({ preferredDate: day(50), contact: { name: 'Cam', email: 'cam@example.com', phone: '5550100000' } }))).body.inquiry;
    const q = (await admin.post(`/api/inquiries/${inq._id}/quote`).send({})).body.quote;
    const res = await cust.post(`/api/quotes/${q._id}/decline`).send({});
    assert.equal(res.body.quote.status, 'declined');
    assert.equal((await cust.get(`/api/inquiries/${inq._id}`)).body.inquiry.status, 'closed');
  });

  it('admin dashboard and contact management work and are admin-only', async () => {
    const s = await admin.get('/api/admin/summary');
    assert.equal(s.status, 200);
    assert.equal(s.body.customers, 2);
    assert.equal((await cust.get('/api/admin/summary')).status, 403);
    const list = await admin.get('/api/customers?q=cam');
    assert.equal(list.body.customers.length, 1);
    assert.equal(list.body.customers[0].passwordHash, undefined);
    const upd = await admin.patch(`/api/customers/${list.body.customers[0]._id}`).send({ phone: '555-777-8888' });
    assert.equal(upd.body.customer.phone, '+1 (555) 777-8888');
    const fix = await admin.patch(`/api/inquiries/${guestInquiry._id}`).send({ contact: { phone: '555-123-4567' }, boxes: 55 });
    assert.equal(fix.body.inquiry.contact.phone, '+1 (555) 123-4567');
    assert.equal(fix.body.inquiry.boxes, 55);
  });

  it('a customer updates their own profile but cannot change their role', async () => {
    const res = await cust.patch('/api/account').send({ phone: '555-222-3333', role: 'admin' });
    assert.equal(res.status, 200);
    assert.equal(res.body.user.role, 'customer');
  });

  it('cancelling a booking frees its slot', async () => {
    const b = (await cust.get('/api/bookings')).body.bookings[0];
    const res = await cust.post(`/api/bookings/${b._id}/cancel`).send({});
    assert.equal(res.body.booking.status, 'cancelled');
    const days = (await client(ctx.app).get(`/api/moving-dates?from=${day(40)}&to=${day(40)}`)).body.days;
    assert.equal(days[0].booked, 0);
  });

  it('rejects malformed ids cleanly', async () => {
    assert.equal((await admin.get('/api/inquiries/not-an-id')).status, 400);
  });
});
