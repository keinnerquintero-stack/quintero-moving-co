# Quintero Moving Co.

A full-stack MERN web app for a packers-and-movers company that is taking its business online. Customers request a quote, see an instant estimate, accept a firm quote from the team and book a moving date. Admins manage service areas, moving dates, customer contacts, quotes and bookings.

Built for the Course 9 portfolio project (Moving Company option) of the UCSB PaCE Full Stack Development program.

## Live demo

**https://quintero-moving-co.onrender.com** (free hosting: the first visit after a quiet period can take about a minute to wake up)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@test.com` | `Admintest123` |
| Customer | `customer@quinteromoving.test` | `demo-customer-2026` |

You can also request a quote as a guest without signing in. These are demo accounts on a demo site.

![Home page](docs/screenshots/01-home.png)

## Features

**Customers and guests**
- Request a quote without an account and get a reference code, or register (with a confirm-password check) to keep every move in one dashboard
- Seven services, each with its own photo, description and price table: full-service, local, long-distance, packing and unpacking, specialty items, labor-only help, apartment and small moves
- Instant estimate from the chosen service, home size, box count, special items and interstate moves
- See which states are served on an interactive US map
- Accept or decline the firm quote, which books the moving date
- Reschedule or cancel their own booking (only the original requester can change the date)
- Customer dashboard with the same sidebar layout as the admin one: counts, next move, quote requests, moves and profile
- Responsive on phones, with page and scroll animations that switch off for visitors who prefer reduced motion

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
| Testing | node:test + supertest against a real MongoDB (36 tests); Playwright walkthrough, also run against the live site |
| Hosting | Render (web service) + MongoDB Atlas, configured by `render.yaml` |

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

You need **Node.js 22.12 or newer** and **MongoDB** (MongoDB Community Server on your computer, or a free MongoDB Atlas cluster).

```bash
git clone https://github.com/keinnerquintero-stack/quintero-moving-co.git
cd quintero-moving-co
npm run build            # installs server + client and builds the React app
```

Copy `server/.env.example` to `server/.env`, then edit it:
- `MONGO_URI`: keep the local default, or paste your Atlas connection string
- `SESSION_SECRET`: paste the output of `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- `ADMIN_PASSWORD`: choose a password of 12+ characters

```bash
npm run seed             # service areas, 7 services, admin, demo customer
npm start                # open http://localhost:4000
```

Demo logins after seeding:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@quinteromoving.test` (or your `ADMIN_EMAIL`) | your `ADMIN_PASSWORD` |
| Customer | `customer@quinteromoving.test` | `demo-customer-2026` |

For development with hot reload, run `npm run dev --prefix server` and `npm run dev --prefix client` in two terminals and open http://localhost:5173.

## Deploy

The app deploys to **Render** (web service) with **MongoDB Atlas** (database) using the `render.yaml` blueprint. Step-by-step guide: [docs/06-DEPLOYMENT.md](docs/06-DEPLOYMENT.md).

## Run the tests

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
| ![Services](docs/screenshots/02-services.png) | ![Where we move](docs/screenshots/03-areas.png) |
| ![Quote form](docs/screenshots/04-quote-form.png) | ![Quote sent](docs/screenshots/05-quote-sent.png) |
| ![Guest quote](docs/screenshots/06-guest-quote.png) | ![Customer dashboard](docs/screenshots/07-customer-dashboard.png) |
| ![Admin overview](docs/screenshots/08-admin-overview.png) | ![Quote builder](docs/screenshots/09-admin-quote-builder.png) |
| ![Bookings](docs/screenshots/10-admin-bookings.png) | ![Moving dates](docs/screenshots/11-admin-calendar.png) |
| ![Service areas](docs/screenshots/12-admin-areas.png) | ![Customers](docs/screenshots/13-admin-customers.png) |
| ![Phone](docs/screenshots/14-mobile-home.png) | ![Tests](docs/screenshots/15-tests.png) |

Photos were supplied by the author from stock image sites. Ratings, reviews and license numbers on the site are sample content.

## Documentation

Planning, design, testing and deployment notes live in [`docs/`](docs/): requirements (01), architecture (02), design (03), testing (05), deployment (06) and the decision log.
