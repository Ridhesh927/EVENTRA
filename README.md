# Incubyte Event Ticket Booking System

Full-stack Event Ticket Booking System built with Node.js, TypeScript, Express, PostgreSQL, Prisma, React, and Tailwind CSS using Test-Driven Development (TDD).

## Tech Stack

- **Backend**: Node.js, TypeScript, Express.js, PostgreSQL, Prisma ORM, Zod, JWT
- **Frontend**: React, TypeScript, Vite, Tailwind CSS
- **Testing**: Vitest, Supertest, PostgreSQL integration tests, k6, Playwright

## Repository Structure

- `backend/` — Express + TypeScript API, Prisma schema/migrations, unit & integration tests
- `frontend/` — React + Vite + Tailwind CSS SPA
- `docs/` — API documentation, development log, test report, screenshots
- `prompts/` — Complete, unedited AI conversation exports
- `tests/` — Shared performance (k6) and E2E (Playwright) tests

## Setup

1. Install dependencies from the repository root:
   ```bash
   npm install
   ```
2. Copy environment templates:
   - `backend/.env.example` → `backend/.env`
   - `frontend/.env.example` → `frontend/.env`
3. Run development servers:
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```

## Scripts

- `npm run dev:backend` — Start backend dev server
- `npm run dev:frontend` — Start frontend dev server
- `npm run build` — Build backend and frontend
- `npm run typecheck` — Run TypeScript typechecking across workspaces
- `npm test` — Run tests across workspaces
 `npm run seed` --workspace=backend

# My AI Usage

*(To be updated as development progresses. Raw, unedited AI conversation exports are preserved in `prompts/`.)*
