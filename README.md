# Vexora
# Vexora

Inventory system for a timber yard. We built it for Durga Timbers as our
5th sem mini project at KLE Tech (Team 11).

The yard has three kinds of people touching stock: the owner, a manager,
and the workers on the floor. Before this, requests for wood were going
through WhatsApp and a notebook, and nobody really knew what was left until
someone went and counted. Vexora puts all of that in one place: workers ask
for timber, managers approve or reject, stock gets updated in a transaction,
and the owner can see what's going on without calling anyone.

## What it does

- Login with three roles (owner / manager / worker). Each one gets its own dashboard.
- Timber stock list with sorting, filtering and search.
- Workers raise requests for timber; managers/owner accept or reject them.
  Accepting a request deducts stock and writes a transaction record.
- Workers can log wastage against what was allocated to them.
- Low-stock alerts. A background check runs every 60s and creates a
  notification when an item drops below its minimum level (managers can
  change the minimum per item).
- Owner/manager can add and remove users.

## Stack

- Frontend: React 19 + Vite
- Backend: Node + Express 5
- DB: PostgreSQL. If `DATABASE_URL` is empty it falls back to SQLite
  (`node:sqlite`), which is handy for running it locally without setting up Postgres.
- Auth: JWT + bcrypt

## Running it locally

You need Node 22.5 or newer (the SQLite fallback uses the built-in `node:sqlite` module).

**Backend**

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`. Either point `DATABASE_URL` at your Postgres, or leave it blank
to use SQLite (it'll create `backend/timbers.db`).

```
DATABASE_URL=
PORT=5000
```

Then seed the default users and start the server:

```bash
npm run seed
npm start
```

It runs on `http://localhost:5000`. Tables are created on startup if they
don't exist.

**Frontend**

From the repo root:

```bash
npm install
npm run dev
```

The API URL is hardcoded in `src/api.js` (`http://localhost:5000/api`).
Change it there if your backend runs somewhere else.

### Test logins

The seed script creates these (password for all three is `12345678`):

| Role    | Email             |
|---------|-------------------|
| Owner   | owner@gmail.com   |
| Manager | manager@gmail.com |
| Worker  | worker@gmail.com  |

Please don't deploy with these.

## The algorithms part

Part of the project requirement was to implement the core operations
ourselves instead of leaning on SQL `ORDER BY` / `WHERE` for everything.
They're in `backend/algorithms.js` (there's a copy in `src/utils/algorithms.js`
for the frontend):

- **Merge sort** for sorting stock by price, quantity, date, timber type, manager name
- **Linear filtering** for in stock / low stock / out of stock, and pending / approved / declined requests
- **Binary search** for looking up by timber name, size, worker, manager, warehouse etc.
  (the list gets sorted on that field first)
- **Mutex lock** (`StockMutexLock`), a promise-queue lock so two requests
  for the same item can't both read the old stock and over-allocate it

There's a demo for the mutex at `POST /api/mutex/simulate`. By default it
fires three workers asking for 17, 3 and 20 units out of 20 at the same time
and returns a timeline showing who got the lock and who got turned down.

One honest note: the lock lives in memory, so it only works because we run a
single Node process. If you ran multiple instances you'd need row locks or
something like Redis instead. The Postgres queries also use `SELECT ... FOR UPDATE`,
so the DB side is covered there.

## API

Everything is under `/api`. Apart from login, register and the health
check, routes need `Authorization: Bearer <token>`.

| Method | Route | Who |
|--------|-------|-----|
| POST | `/login` | anyone |
| POST | `/register-owner` | anyone |
| GET | `/me` | logged in |
| GET | `/dashboard` | all roles |
| GET | `/timber` | all roles |
| POST | `/timber/algorithms` | all roles |
| PATCH | `/timber/:id/min` | manager, owner |
| POST | `/requests` | all roles |
| GET | `/requests` | all roles |
| POST | `/requests/:id/accept` | manager, owner |
| POST | `/requests/:id/reject` | manager, owner |
| GET | `/txns` | manager, owner |
| GET | `/allocations/mine` | all roles |
| POST | `/wastage` | all roles |
| GET | `/wastage` | all roles |
| GET | `/users` | owner, manager |
| POST | `/users` | owner, manager |
| DELETE | `/users/:id` | owner, manager |
| GET | `/notifications` | manager, owner |
| PATCH | `/notifications/:id/read` | manager, owner |
| POST | `/mutex/simulate` | anyone (demo) |
| GET | `/health` | anyone |

## Tests

No test framework, just plain scripts that hit the API and check the algorithms:

```bash
cd backend
node test_algorithms.js
node run_all_tests.js   # spins up a test server on port 5055
```

## Folder layout

```
backend/
  routes/        express routers
  controllers/   request/response handling
  services/      business logic
  db/            queries (one file per table) + db setup
  middleware/    auth, validation, error handler
  algorithms.js  sort / filter / search / mutex
src/
  Pages/         Landing, Login, Owner, Manager, Worker, InventoryTable
  api.js         fetch wrapper
```

## Team

Team 11, CSE, KLE Technological University. Guide: Neha T

- Sanskruti A: inventory engine, database
- Bharatesh N: search and sorting
- Pruthviraj: web interface and dashboards
- Sneha V: task scheduling

## Things we'd still like to fix

- API URL should come from an env variable instead of being hardcoded
- `/mutex/simulate` is open to anyone. Fine for a demo, should be locked down otherwise
- The algorithms file is duplicated between frontend and backend
- No real test framework yet
