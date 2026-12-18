# Architecture Decisions

| ID | Decision | Status | Reason |
|---|---|---|---|
| ADR-001 | MongoDB + Mongoose over MySQL + Prisma | Accepted | Spec default, matches Atlas deploy demo and Campus Connect |
| ADR-002 | Vite instead of Create React App | Accepted (instructor ruling) | CRA deprecated |
| ADR-003 | Single repo, Express serves the built React app in production | Accepted | One Render service, same-origin cookies, simpler deploy |
| ADR-004 | Session cookies (express-session + connect-mongo) over JWT for the browser | Accepted | Instructor guidance; httpOnly cookie avoids token storage in JS |
| ADR-005 | Quotes and bookings as separate collections | Accepted | Admins query across customers; status transitions are simpler |
| ADR-006 | Build a React admin UI rather than Compass-only | Accepted | Stronger portfolio piece; covers all CRUD visibly |
| ADR-007 | Guest quote requests with a reference code, plus registered customers | Accepted | Lower friction for leads, which is the business problem |
| ADR-008 | Service areas are the 50 states + DC, all active by default | Accepted | Keinner chose nationwide coverage on 2026-12-16 |
| ADR-009 | CSRF defense via required X-Requested-With header + SameSite=lax cookies | Accepted | SPA on same origin; no token plumbing needed |
| ADR-010 | Moving dates stored as YYYY-MM-DD strings; only exceptions stored | Accepted | No time-zone drift; atomic slot reservation with $expr |
| ADR-011 | Royal is the only design; the temporary theme picker was removed | Accepted | Keinner chose it on 2026-12-17 after comparing seven palettes |
| ADR-012 | Customers and admins share one sidebar dashboard layout | Accepted | Consistent look; customers simply see fewer menu items |
| ADR-013 | Render Blueprint (render.yaml) with SEED_ON_START=1 | Accepted | Free plan has no shell; the seed is idempotent, so it runs safely on every start |
