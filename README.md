# Vexora

Timber inventory and warehouse management system for Durga Timbers, with role-based access for Owners, Managers, and Workers.

## Structure

- `backend/` - Node.js + Express REST API (JWT auth, SQLite/PostgreSQL repositories, stock allocation mutex, low-stock alerts, sorting/searching/filtering)
- `frontend/` - React + Vite web client

## Setup

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm start
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Tests

```bash
node backend/test_algorithms.js
node backend/run_all_tests.js
```
