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

# My AI Usage

- **Tools Used**: Antigravity (Gemini 4 Hydrogen).
- **Actual Uses**: Repository scaffolding, Prisma schema and migration setup, Express route/service/repository boilerplate, Jest + Supertest and Vitest + RTL test suites, React UI components, Razorpay/Firebase/Nodemailer integration, and k6 load-testing script.
- **Reflection**: Using AI in a strict TDD and review-first workflow accelerated boilerplate and test authoring while keeping architecture, security invariants (atomic transactions, server-side RBAC, payment signature verification), and final acceptance under developer control. Complete, unedited AI session exports are preserved in `prompts/`.
