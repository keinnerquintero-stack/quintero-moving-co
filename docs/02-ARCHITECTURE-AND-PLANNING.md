# 02 Architecture and Planning

**Last updated:** 2026-12-16 · **Quality gate 02:** waiting for approval.

## 1. Architecture
```
React (Vite) SPA  --fetch /api, cookie session-->  Express 5 API  --Mongoose-->  MongoDB (local / Atlas)
   React Router                                   helmet, rate-limit, zod, argon2
   role-aware UI                                  express-session + connect-mongo
```
One repository, two packages: `client/` (Vite + React) and `server/` (Express). In production Express serves the built React files, so Render runs a single web service and cookies stay same-origin (no CORS headaches).

## 2. Stack (justified)
| Layer | Choice | Why |
|---|---|---|
| Front end | React 19 + Vite + React Router | Required by spec; Vite per instructor |
| Styling | Plain CSS with design tokens (CSS variables) | Light, no framework lock-in, full control of a non-generic look |
| Back end | Node 22 + Express 5 | Required; matches Campus Connect |
| Data | MongoDB + Mongoose 9 | Spec default; matches the Atlas deploy demo |
| Auth | Session cookie (express-session + connect-mongo), argon2 | Instructor: sessions for browser requests; mirrors Campus Connect |
| Validation | zod on request bodies + Mongoose schema validators | Validate on both layers |
| Logging | pino-http | Taught in Course 7; optional |
| Tests | node:test + supertest (API), Vitest + Testing Library (UI, stretch) | Built-in runner taught in Course 7 |
| Deploy | Render web service + MongoDB Atlas M0 | Instructor's target |

## 3. Data model
- **User** {name, email (unique), phone, passwordHash, role: customer|admin, timestamps}
- **ServiceArea** {name, city, state, zipCodes[], status: active|coming_soon}
- **Service** {name, description, basePrice, pricePerRoom, pricePerBox, active}
- **MovingDate** {date (unique), capacity, booked, blackout}
- **Inquiry** {customer ref | guest{name,email,phone}, referenceCode, pickup{address, zip}, destination{address, zip}, serviceArea ref, preferredDate, rooms, boxes, specialItems[], notes, status: new|quoted|closed}
- **Quote** {inquiry ref, customer ref, service ref, estimatedPrice, lineItems, validUntil, status: pending|accepted|declined|expired, adminNotes}
- **Booking** {quote ref, customer ref, movingDate ref, status: requested|confirmed|completed|cancelled, history[] of changes}
- **AuditLog** (stretch) {actor, action, entity, entityId, before, after, at}

Indexes: User.email unique; MovingDate.date unique; Inquiry {customer, preferredDate}; partial unique to block duplicate open inquiries for the same pickup + date.

## 4. API (REST)
| Method | Path | Who |
|---|---|---|
| POST | /api/auth/register, /api/auth/login, /api/auth/logout; GET /api/auth/me | public / any |
| GET | /api/service-areas | public |
| POST/PATCH/DELETE | /api/service-areas/:id | admin |
| GET | /api/services | public; POST/PATCH admin |
| GET | /api/moving-dates?from&to | public (availability); POST/PATCH admin |
| POST | /api/inquiries | guest or customer |
| GET | /api/inquiries | customer = own, admin = all |
| GET | /api/inquiries/lookup?ref&email | guest status lookup |
| POST | /api/inquiries/:id/quote | admin |
| GET | /api/quotes, /api/quotes/:id | owner or admin |
| POST | /api/quotes/:id/accept, /decline | owner |
| GET | /api/bookings | own / all |
| PATCH | /api/bookings/:id | owner (reschedule, cancel) or admin (confirm, complete) |
| GET/PATCH | /api/customers, /api/customers/:id | admin |

Middleware: `requireAuth`, `requireRole('admin')`, ownership check in services. Centralized error handler returns `{error: {message, code}}`.

## 5. Front-end routes
Public: `/`, `/services`, `/areas`, `/quote`, `/quote/status`, `/login`, `/register`
Customer: `/account`, `/account/inquiries`, `/account/quotes/:id`, `/account/bookings`
Admin: `/admin`, `/admin/inquiries`, `/admin/quotes`, `/admin/bookings`, `/admin/areas`, `/admin/dates`, `/admin/customers`, `/admin/services`
Route guards on the client for UX; the server is the real gate.

## 6. Milestones (MVP first, then expand)
| # | Milestone | Done when |
|---|---|---|
| M1 | Repo scaffold, env validation, DB connect, health route, CI-free test runner | `npm test` passes, first commits pushed |
| M2 | Auth (register/login/logout/me), seeded admin | Integration tests pass |
| M3 | Service areas + one seeded service + moving dates | Public lists work, admin CRUD tested |
| M4 | Inquiry flow (guest + customer) with validation | Duplicate/past-date/out-of-area cases rejected |
| M5 | Admin prices quote, customer accepts, booking created, admin confirms | Happy path end to end |
| M6 | React UI: public pages + quote form + customer dashboard | Responsive, accessible forms |
| M7 | React admin dashboard | All admin FRs reachable |
| M8 | Design polish with Keinner's photos, empty/error/loading states | UX review |
| M9 | QA pass, README, screenshots | Test report in docs/05 |
| M10 | Deploy to Render + Atlas | Production smoke test |

## 7. Git strategy
`main` protected-by-habit; feature branches per milestone (`feat/auth`, `feat/inquiries`...), small descriptive commits, merge when tests pass. `.env` never committed; `.env.example` documents the variables.

## 8. Testing approach
API integration tests on an in-memory MongoDB (mongodb-memory-server) for every FR, including negative cases (wrong role, not owner, duplicate, past date, outside service area). Unit tests for pricing and validators.
