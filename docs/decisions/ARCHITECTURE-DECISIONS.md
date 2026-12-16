# Architecture Decisions

| ID | Decision | Status | Reason |
|---|---|---|---|
| ADR-001 | MongoDB + Mongoose over MySQL + Prisma | Proposed | Spec default, matches Atlas deploy demo and Campus Connect |
| ADR-002 | Vite instead of Create React App | Accepted (instructor ruling) | CRA deprecated |
| ADR-003 | Single repo, Express serves the built React app in production | Proposed | One Render service, same-origin cookies, simpler deploy |
| ADR-004 | Session cookies (express-session + connect-mongo) over JWT for the browser | Proposed | Instructor guidance; httpOnly cookie avoids token storage in JS |
| ADR-005 | Quotes and bookings as separate collections | Proposed | Admins query across customers; status transitions are simpler |
| ADR-006 | Build a React admin UI rather than Compass-only | Proposed | Stronger portfolio piece; covers all CRUD visibly |
| ADR-007 | Guest quote requests with a reference code, plus registered customers | Proposed | Lower friction for leads, which is the business problem |
