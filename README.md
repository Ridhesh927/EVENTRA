# EVENTRA — Event Ticket Booking System

Full-stack Event Ticket Booking System built with Node.js, TypeScript, Express, PostgreSQL (Neon), Prisma ORM, React, Vite, and Tailwind CSS using Test-Driven Development (TDD).

## Tech Stack

- **Backend**: Node.js, TypeScript (strict), Express.js, PostgreSQL (Neon), Prisma ORM, Zod, `bcryptjs`, JWT, `firebase-admin`, Razorpay, Nodemailer
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, React Router, Firebase Auth (Google Sign-In), Razorpay Checkout, `jsPDF`
- **Testing**: Jest + Supertest (backend integration), Vitest + React Testing Library (frontend), k6 (load & stress testing)

## Key Features

- **Authentication & Authorization**: Email/password registration & login (`bcryptjs` + JWT), Google Sign-In (`firebase-admin` token verification), server-side `USER` / `ADMIN` RBAC, Nodemailer password reset, and terminal/Fast2SMS phone OTP verification.
- **Event Discovery & Management**: Public event listing, search, category/city/availability filters, automatic `UPCOMING` / `STARTED` / `COMPLETED` status, and Admin CRUD + seat inventory management (`ManageEventsPage`).
- **Transactional Booking & Wallet**: Atomic seat decrement/restore inside Prisma `$transaction`, price-at-booking snapshot (in paise), Razorpay order + HMAC-SHA256 signature verification, inbuilt user wallet (refunds on cancellation/event deletion + wallet top-up), PDF ticket receipts, and 10-minute sliding-window rate limiting.

## Screenshots

- Homepage: `docs/screenshots/homepage.png`
- Login & Sign Up: `docs/screenshots/auth.png`
- My Bookings & PDF Receipt: `docs/screenshots/my-bookings.png`
- Admin Manage Events: `docs/screenshots/admin-events.png`

## Setup

1. Install dependencies from the repository root:
   ```bash
   npm install
   ```
2. Copy environment templates and configure your credentials:
   - `backend/.env.example` → `backend/.env`
   - `frontend/.env.example` → `frontend/.env`
3. Run database migrations:
   ```bash
   cd backend && npx prisma migrate deploy
   ```
4. Start development servers:
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```

## Scripts

- `npm run dev:backend` — Start Express backend dev server
- `npm run dev:frontend` — Start Vite frontend dev server
- `npm run build` — Build backend and frontend
- `npm run typecheck` — Run TypeScript typechecking across workspaces
- `npm test` — Run Jest (backend) and Vitest (frontend) test suites
- `k6 run tests/performance/k6-booking.js` — Run k6 load & stress test (report in `tests/report/K6_LOAD_STRESS_REPORT.md`)

Screen Shot: 

Home Page: 
<img width="1349" height="639" alt="image" src="https://github.com/user-attachments/assets/e899e315-dcac-4291-93a1-d70e2ad104b7" />
<img width="1348" height="636" alt="image" src="https://github.com/user-attachments/assets/ba839a2e-7165-4929-875c-b5bdc7469185" />

Login / Sign Up:

<img width="450" height="573" alt="image" src="https://github.com/user-attachments/assets/728aecea-9551-4dd1-ae72-29dfabaf6b5c" />

<img width="491" height="509" alt="image" src="https://github.com/user-attachments/assets/459884b8-2df7-44e1-921a-2eb6da131265" />

Admin Login Manage Event 

Create Event :

<img width="484" height="459" alt="image" src="https://github.com/user-attachments/assets/4325aae1-174d-4af8-9ba6-083ca2930b47" />

Manage a Edit: 

<img width="471" height="407" alt="image" src="https://github.com/user-attachments/assets/233522bd-a768-49fc-8bc5-0a9d0fe4df13" />

Users My Booking:

<img width="1366" height="574" alt="image" src="https://github.com/user-attachments/assets/a2a13830-a52b-4c79-b2f6-463959f2ed7d" />

User Setting [ containing BASIC USER DATA/ WALLET REFILL /CHANGE PASSWORD
 
 <img width="1293" height="637" alt="image" src="https://github.com/user-attachments/assets/8661102c-26dd-49ab-9d4c-2a880b78f982" />

# My AI Usage

- **Tools Used**: Antigravity (Gemini 4 Hydrogen).
- **Actual Uses**: Repository scaffolding, Prisma schema and migration setup, Express route/service/repository boilerplate, Jest + Supertest and Vitest + RTL test suites, React UI components, Razorpay/Firebase/Nodemailer integration, and k6 load-testing script.
- **Reflection**: Using AI in a strict TDD and review-first workflow accelerated boilerplate and test authoring while keeping architecture, security invariants (atomic transactions, server-side RBAC, payment signature verification), and final acceptance under developer control. Complete, unedited AI session exports are preserved in `prompts/`.
