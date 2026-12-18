# 01 Discovery and Requirements

**Last updated:** 2026-12-18 · **Quality gate 01:** passed. Decisions in section 7 confirmed by Keinner; all requirements below are built and verified (see 05-TESTING-AND-QA.md).

## 1. Objective
Turn the official problem statement and the instructor's Dec 10 interpretation into a confirmed, testable requirement set before any code is written.

## 2. The official problem statement (verbatim summary)
- Objective: an online application for a packers and movers company using MERN. Users submit inquiries, receive quotations based on provided details, and book moving services.
- Deliverables (the PDF says "cab"; the instructor ruled this is a copy-paste artifact from a taxi spec, read it as "moving service"):
  1. Admin can define the areas where moving services can be booked.
  2. Admin can view and maintain all contact details.
  3. Customers can book a moving service instantly.
  4. Customers can see the areas where the service is available.
- Tasks: React front end (spec says Create React App; ruled deprecated, use **Vite**), Node + Express back end, MongoDB for inquiries and bookings, Git repo, customer inquiry UI, responsive UI, back-end routes that store inquiries in MongoDB, all code in Git.

## 3. Instructor rulings that change the build (Dec 10)
| Topic | Ruling |
|---|---|
| "Cab" | Read as moving service everywhere |
| CRA | Use Vite + React template |
| Database | MongoDB + Mongoose (default). MySQL + Prisma allowed |
| Admin UI | Not strictly required if README documents admin work through Compass; a real admin UI is stronger |
| Roles | Customer and admin. Never choose a role at login; assign at registration or elevate from the back end |
| Auth | Hash passwords; session cookie for the browser; route-gating middleware; ownership checks |
| Guest booking | Allowed (reference number), registration optional |
| Payment | None. Admins confirm quotes and bookings; no money moves |
| MVP | One service area and one seeded service first, others "coming soon". Happy path: register, request quote, admin prices it, customer books, admin confirms |
| Validation | No duplicate or overlapping inquiries, no impossible dates (past dates), only the original requester changes their date; validate on app (Mongoose/zod) and DB level; sanitize all input |
| Errors | Centralized error handling with friendly messages |
| REST | GET read, POST create, PUT/PATCH update, DELETE delete (her spoken mapping was wrong) |
| Responsive | Mandatory for customers; admin may be desktop-first but tablet-friendly is a plus |
| Deploy | Render + MongoDB Atlas. If deploy fails, README gets clone-and-run-locally steps |

## 4. Functional requirements (acceptance criteria)
**Public / guest**
- FR-01 View home, services and pricing basics, and the list of service areas (active vs "coming soon").
- FR-02 Request a quote via a form: name, email, phone, pickup ZIP/address, destination address, move date, home size (rooms), approximate box count, special items, notes.
- FR-03 Pickup location must be inside an active service area, otherwise a clear message.

**Customer (registered)**
- FR-04 Register and log in (role = customer assigned server-side).
- FR-05 Submit and see their own inquiries / quote requests with status.
- FR-06 See a quote once an admin prices it; accept it to book the date, or decline.
- FR-07 See their bookings; reschedule or cancel their own booking (ownership enforced).
- FR-08 Edit their own contact details.

**Admin**
- FR-09 Create, edit, activate/deactivate service areas.
- FR-10 Manage available moving dates (capacity per day, blackout dates).
- FR-11 View all inquiries, price them into quotes, and confirm or reject bookings.
- FR-12 View and maintain all customer contact details (including room and box counts on inquiries).
- FR-13 Maintain the service catalogue (description, base price). The MVP started with one seeded service; the final app seeds seven, each with its own photo.
- FR-14 Dashboard summary: new inquiries, pending quotes, upcoming bookings.

## 5. Non-functional requirements
- NFR-01 Security: argon2 password hashing, helmet headers, httpOnly/secure session cookies, CSRF protection or SameSite strategy, rate limiting on auth, input validation + sanitization, secrets in .env only, env validated at startup.
- NFR-02 Responsive from 360 px phone width to desktop; WCAG 2.1 AA basics (contrast, labels, keyboard).
- NFR-03 Data persists server-side in MongoDB, never only in the browser.
- NFR-04 Automated tests with node:test (API integration + unit), plus React component tests if time allows.
- NFR-05 Many small descriptive commits from day one.

## 6. Data relationships (answers to the instructor's nine questions)
- A customer can hold **multiple** inquiries, quotes and bookings (Keinner answered "multiple" in class).
- Inquiries are their own collection (customer ref, or guest contact + reference number).
- Quote is its own collection referencing the inquiry, so admins can list and filter across customers.
- Booking references the quote and a moving date slot.
- Both roles see the quote; only admins edit price; customers accept or decline.

## 7. Decisions (confirmed by Keinner 2026-12-16)
1. Name: Quintero Moving Co.
2. Service area: the whole United States (50 states + DC).
3. Repo: github.com/keinnerquintero-stack/quintero-moving-co
4. Admin UI in React: yes.
5. Guest quote requests: yes.

## 8. Risks and unknowns
- No due date, rubric or pass mark has been stated by the program.
- Deployment: resolved. Deployed to Render + Atlas on 2026-12-18 using a render.yaml blueprint.
- Images: resolved. Keinner supplied the logo and all photos (hero, packing, and one per service).
