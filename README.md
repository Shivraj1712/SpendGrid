# SpendGrid v2.0

A personal expense tracker built as a full-stack monorepo with a **Go + Fiber v3 + PostgreSQL** REST API and a **React + Vite + Tailwind CSS** web application.

## Demo

[![Watch the SpendGrid demo](videos/spendgrid-demo.jpg)](videos/spendgrid-demo.mp4)

Click the preview to open the 18-second demo video.

Music: “Happy Beats / Business Moves, Vol. 12” by Sascha Ende, [ende.app](https://ende.app/en), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

---

## Features

- **Expense Management:** Create, edit, and delete expenses with validation for title (3–50 chars), description, category, and positive whole-number amounts.
- **Search & Category Filtering:** Search across expense titles, descriptions, or exact amounts, or filter by 7 categories (`food`, `entertainment`, `utilities`, `transport`, `shopping`, `health`, `others`).
- **Spending Analytics:** Lifetime totals (`total_amount`, `no_of_expenses`) and per-category breakdown charts synced with the user profile.
- **HTTP-Only Cookie Auth:** JWT access (`15m`) and refresh (`72h`) cookies with automatic token rotation and bcrypt password hashing.
- **Account Management:** Dedicated profile page for updating account details and changing passwords.
- **Interactive API Docs:** OpenAPI 3.0.3 spec and Swagger UI served directly by the backend at `/api/v2/docs/`.

---

## Monorepo Structure

```text
SpendGrid/
├── Makefile          # Convenience shortcuts (`make server`, `make tidy`)
├── backend/          # Go + Fiber v3 REST API, SQL migrations, OpenAPI docs
└── frontend/         # React + Vite + Tailwind CSS SPA (Vercel-ready)
```

For setup, architecture, and deployment details for each half, see:
- [`backend/README.md`](backend/README.md)
- [`frontend/README.md`](frontend/README.md)

---

## Quick Start (Local Development)

### 1. Start the Backend

```bash
cd backend
# Create backend/.env with PORT, DATABASE_URL, ACCESS_SECRET, REFRESH_SECRET, FRONTEND_ORIGIN
go run ./cmd/api
```

Or using the root `Makefile` (requires `air` for hot reload):

```bash
make server
```

### 2. Start the Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and communicates with the backend at `http://localhost:8080/api/v2` by default.

---

## Split Deployment Overview

- **Backend (Render / Go host):** Root directory `backend`, build `go build -o server ./cmd/api`, run `./server` with production env vars (`PORT`, `DATABASE_URL`, `ACCESS_SECRET`, `REFRESH_SECRET`, `FRONTEND_ORIGIN`).
- **Frontend (Vercel):** Root directory `frontend`, set `VITE_API_URL=https://<your-backend-host>/api/v2`, with `vercel.json` handling client-side SPA rewrites.

