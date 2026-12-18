# 05 Testing and QA

**Last updated:** 2026-12-18

## Automated API tests (node:test + supertest, real MongoDB)
Run with `npm test` (needs a MongoDB server; `TEST_MONGO_URI` defaults to `mongodb://127.0.0.1:27017`). Each test file uses a throwaway database.

Result on 2026-12-18: **36 tests, 36 passed, 0 failed.**

| Area | Covered scenarios |
|---|---|
| Auth (9) | health; register assigns customer role even if admin is requested; email normalized; no password hash returned; duplicate email 409; field-level errors; generic wrong-password message; login/logout; missing CSRF header 403; seeded admin role; JSON 404 |
| Catalog (9) | 51 areas seeded idempotently; admin closes a state; customers/guests blocked (403/401); unknown state 404; all seven seeded services listed, admin create/hide; negative price rejected; availability defaults and past days; blackout; impossible dates and oversized ranges |
| Flow (18) | guest estimate math; duplicate request 409; past/today date, same address, closed state, blackout rejected; guest lookup needs matching email; only admins quote; one live quote per request; admin cannot accept for a customer; strangers get 404; acceptance books once and fills the slot; invalid status jumps 409; only the requester reschedules and the old slot is freed; full day cannot be over-booked; customers see only their own records; decline closes request; admin summary and contact edits; role cannot be self-escalated; cancelling frees slot; malformed ids 400 |

## Browser walkthrough (Playwright, production build served by Express)
Guest quote from the home page → admin signs in and sends an edited quote → guest finds the request by reference + email and accepts → admin confirms the booking → admin views the calendar and closes Hawaii → customer registers on a phone viewport. All steps passed; screenshots are in `docs/screenshots/`. No JavaScript errors.

## Live site check (2026-12-18)
Playwright against https://quintero-moving-co.onrender.com: home, services (7 services, all photos), service areas (51), guest quote with reference code, status lookup, demo customer dashboard, admin sign-in and every admin page, password-mismatch check on sign-up, guests redirected from /admin to sign-in, session cookie Secure + HttpOnly + SameSite=Lax, health check `{"status":"ok","db":"up"}`. No JavaScript errors.

## Not done (out of scope for this project)
- React component tests (Vitest + Testing Library)
- Cross-browser check beyond Chromium
