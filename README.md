# Quintero Moving Co.

A full-stack MERN web app for a packers-and-movers company that is taking its business online. Customers request a quote, see an instant estimate, accept a firm quote from the team and book a moving date. Admins manage service areas, moving dates, customer contacts, quotes and bookings.

Built for the Course 9 portfolio project (Moving Company option) of the UCSB PaCE Full Stack Development program.

![Home page](docs/screenshots/01-home.png)

## Features

**Customers and guests**
- Request a quote without an account and get a reference code, or register to keep every move in one dashboard
- Instant estimate from home size, box count, special items and interstate distance
- See which states are served on an interactive US map
- Accept or decline the firm quote, which books the moving date
- Reschedule or cancel their own booking (only the original requester can change the date)

**Admins**
- Overview of new requests, pending quotes, bookings to confirm and the next 14 days
- Turn quote requests into quotes by editing the prefilled line items
- Confirm, complete or cancel bookings
- Set daily crew capacity and block dates
- Open or close any of the 50 states and DC for booking
- View and edit customer contact details and the size of each move
- Manage the service catalogue and pricing

## Tech stack

| Layer | Tools |
|---|---|
| Front end | React 19, React Router, Vite |
| Back end | Node.js 22, Express 5 |
| Database | MongoDB with Mongoose |
| Auth | Sessions in MongoDB (express-session + connect-mongo), argon2 password hashing |
| Security | helmet, rate limiting, zod validation, CSRF header check, env validation at startup |
| Testing | node:test + supertest against a real MongoDB; Playwright walkthrough |

## Project structure

```
client/   React app (Vite)
server/   Express API
  src/config       env validation, DB and logger
  src/middleware   auth, sessions, CSRF, errors, validation
  src/models       Mongoose schemas
  src/services     business logic
  src/routes       REST endpoints
  test/            API tests
docs/     planning, design, testing docs and screenshots
```

## Run it locally

You need Node.js 22.12 or newer and MongoDB (local, Docker or a free Atlas cluster).

```bash
git clone https://github.com/keinnerquintero-stack/quintero-moving-co.git
cd quintero-moving-co
npm run install:all

cp server/.env.example server/.env
# edit server/.env: set MONGO_URI, and SESSION_SECRET to the output of
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# seed the 50 states + DC, the starter service and an admin account
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=choose-a-long-password npm run seed

# terminal 1: API on http://localhost:4000
npm run dev --prefix server
# terminal 2: React app on http://localhost:5173 (proxies /api to the server)
npm run dev --prefix client
```

Sign in with the admin email and password you seeded to reach `/admin`. Customers register at `/register`, or request a quote as a guest at `/quote`.

### Run the tests

```bash
npm test   # needs MongoDB at mongodb://127.0.0.1:27017, or set TEST_MONGO_URI
```

## API overview

| Method | Path | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout` | Public |
| GET | `/api/auth/me` | Public (returns `user: null` when signed out) |
| GET | `/api/service-areas`, `/api/services`, `/api/moving-dates?from&to` | Public |
| PATCH | `/api/service-areas/:code`, `/api/moving-dates/:date` | Admin |
| POST, PATCH | `/api/services`, `/api/services/:id` | Admin |
| POST | `/api/inquiries` | Guest or customer |
| POST | `/api/inquiries/lookup` | Guest with reference code + email |
| GET | `/api/inquiries`, `/api/inquiries/:id` | Owner or admin |
| PATCH | `/api/inquiries/:id` | Admin |
| POST | `/api/inquiries/:id/quote` | Admin |
| POST | `/api/quotes/:id/accept`, `/api/quotes/:id/decline` | Owner |
| GET | `/api/bookings` | Owner or admin |
| POST | `/api/bookings/:id/reschedule`, `/api/bookings/:id/cancel` | Owner |
| PATCH | `/api/bookings/:id` | Admin (confirm, complete, cancel) |
| GET | `/api/admin/summary`, `/api/customers` | Admin |
| PATCH | `/api/customers/:id`, `/api/account` | Admin / signed-in customer |

All state-changing requests must send `X-Requested-With: fetch`. Errors come back as `{ "error": { "status", "message", "details" } }`.

## Notes on the problem statement

- The original statement says "cab" in its deliverables. Per the instructor, this was read as "moving service".
- Create React App is deprecated, so the front end uses Vite.
- No payments are taken. Admins confirm quotes and bookings.

## Screenshots

| | |
|---|---|
| ![Quote sent](docs/screenshots/03-quote-sent.png) | ![Guest quote](docs/screenshots/07-guest-quote.png) |
| ![Admin overview](docs/screenshots/04-admin-overview.png) | ![Quote builder](docs/screenshots/06-admin-quote-builder.png) |
| ![Bookings](docs/screenshots/09-admin-bookings.png) | ![Calendar](docs/screenshots/10-admin-calendar.png) |

## Documentation

Planning and decisions live in [`docs/`](docs/).
