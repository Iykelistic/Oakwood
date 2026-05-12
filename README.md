# Mini Tax & Invoice Dashboard

Lightweight full-stack app for managing clients, creating invoices, and calculating tax owed per invoice.

## Tech Stack
- Backend: Node.js, Express, TypeScript
- Database: SQLite (`sqlite3`)
- Frontend: Vanilla HTML/CSS/JavaScript

## Features
- Client listing via REST API (`GET /api/clients`)
- Invoice creation (`POST /api/invoices`)
- Invoice summary with calculated `tax_owed` (`GET /api/invoices/summary`)
- Mark invoice as paid (`PATCH /api/invoices/:id/status`)
- Backend validation for non-negative values and valid status/client
- DB setup and seed scripts with 2 dummy clients

## Project Structure
- `src/server.ts` - Express server, API wiring, static hosting
- `src/db.ts` - SQLite connection, schema init, and seed logic
- `src/routes/clients.ts` - Clients endpoint
- `src/routes/invoices.ts` - Invoice endpoints and validation
- `src/scripts/setupDb.ts` - Schema + seed script
- `src/scripts/seed.ts` - Seed-only script
- `public/` - Single-page frontend (`index.html`, `app.js`, `styles.css`)

## Setup
1. Install dependencies:
   - `npm install`
2. Initialize and seed the SQLite database:
   - `npm run db:setup`
3. Run the server in dev mode:
   - `npm run dev`
4. Open the app:
   - [http://localhost:3000](http://localhost:3000)

## Available Scripts
- `npm run dev` - start dev server with live reload
- `npm run build` - compile TypeScript to `dist/`
- `npm run start` - run compiled server
- `npm run db:setup` - create tables and seed 2 dummy clients
- `npm run db:seed` - run seed only (idempotent)

## API Endpoints

### `GET /api/clients`
Returns all clients.

Example response:
```json
[
  {
    "id": 1,
    "name": "Alice Johnson",
    "email": "alice.johnson@example.com",
    "created_at": "2026-05-05 09:00:00"
  }
]
```

### `POST /api/invoices`
Creates an invoice.

Request body:
```json
{
  "client_id": 1,
  "amount": 1000,
  "tax_rate": 15,
  "status": "Unpaid"
}
```

### `GET /api/invoices/summary`
Returns joined invoice data with dynamic `tax_owed`:
- `tax_owed = amount * (tax_rate / 100)`

### `PATCH /api/invoices/:id/status`
Updates invoice status (`Paid` or `Unpaid`).

Request body:
```json
{
  "status": "Paid"
}
```

## Frontend Behavior
- Loads clients into invoice form dropdown
- Submits new invoices without full page reload
- Refreshes invoice summary dynamically
- Supports "Mark as Paid" for unpaid invoices
