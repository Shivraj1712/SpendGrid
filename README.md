# SpendGrid

SpendGrid is a full-stack personal expense tracker built around a layered Go REST API and a React single-page application. It supports account authentication, user-scoped expense management, search and category filtering, and spending summaries.

## Live Application

| Resource | URL |
|---|---|
| Frontend | https://spendgridv2.vercel.app |
| Backend API | https://spendgrid.onrender.com |
| API base path | https://spendgrid.onrender.com/api/v2 |
| Swagger UI | https://spendgrid.onrender.com/api/v2/docs/ |
| OpenAPI specification | [backend/docs/openapi.yaml](backend/docs/openapi.yaml) |

The frontend and backend are deployed separately. The browser communicates with the API using credentialed requests; authentication tokens are handled through HTTP-only cookies.

## Features

- **Account management:** Registration, login, logout, profile viewing and editing, and password updates.
- **Cookie-based authentication:** JWT access and refresh tokens with HTTP-only cookies and bcrypt password hashing.
- **Expense CRUD:** Create, list, update, and delete expenses belonging to the authenticated user.
- **Search and filtering:** Client-side fuzzy search across loaded expenses by title, description, category, or amount; backend endpoints also provide text search and exact amount matching. Category filtering is handled by the API.
- **Spending summaries:** Lifetime expense total, transaction count, average expense, and category-wise totals.
- **API documentation:** OpenAPI 3.0.3 specification served through Swagger UI.

## Technology Stack

| Area | Technologies |
|---|---|
| Backend language | Go 1.27.4 |
| HTTP framework | Fiber v3 |
| Database | PostgreSQL |
| Database driver | pgx/v5 and pgxpool |
| Authentication | JWT (HS256), HTTP-only cookies, bcrypt |
| Validation | go-playground/validator |
| Frontend | React 19 |
| Routing | React Router v7 |
| Build tool | Vite 6 |
| Styling | Tailwind CSS v4 |
| HTTP client | Axios |
| Icons | lucide-react |
| API specification | OpenAPI 3.0.3, Swagger UI |
| Hosting | Render (API), Vercel (frontend) |

## Repository Structure

```text
SpendGrid/
├── backend/
│   ├── cmd/api/                  # API entry point
│   ├── db/
│   │   ├── migrations/           # PostgreSQL migrations
│   │   └── schema.sql            # Schema snapshot
│   ├── docs/                     # OpenAPI specification and Swagger UI
│   └── internal/
│       ├── app/                  # Fiber setup and dependency wiring
│       ├── auth/                 # JWT and bcrypt helpers
│       ├── config/               # Environment configuration
│       ├── database/             # PostgreSQL connection pool
│       ├── handler/              # HTTP handlers
│       ├── middleware/           # CORS, auth, logging, recovery, rate limiting
│       ├── models/               # Domain and statistics models
│       ├── repository/           # PostgreSQL queries
│       ├── routes/               # API route registration
│       ├── service/              # Business logic
│       ├── utils/                # Shared parsing and category helpers
│       └── validator/            # Request structs and validation
├── frontend/
│   ├── src/
│   │   ├── api/                  # Axios client and API functions
│   │   ├── components/           # Reusable components and modals
│   │   ├── context/              # Authentication and toast state
│   │   ├── pages/                # Home, auth, dashboard, and profile pages
│   │   └── utils/                # Formatters and fuzzy search
│   └── vercel.json               # SPA route rewrite
├── Makefile
└── README.md
```

## Run Locally

### Prerequisites

- Go 1.27.4 or a compatible Go toolchain
- Node.js and npm
- PostgreSQL

### 1. Configure and run the backend

Create a PostgreSQL database and apply the migration at `backend/db/migrations/20261128120101_init_schema.sql`.

Create `backend/.env`:

```env
PORT=8080
DATABASE_URL=postgres://user:password@localhost:5432/spendgrid?sslmode=disable
ACCESS_SECRET=replace-with-a-long-random-secret
REFRESH_SECRET=replace-with-a-different-long-random-secret
FRONTEND_ORIGIN=http://localhost:5173
```

Start the API:

```bash
cd backend
go mod download
go run ./cmd/api
```

The API listens on `http://localhost:8080`; local Swagger UI is served at `http://localhost:8080/api/v2/docs/`.

### 2. Configure and run the frontend

In a separate terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The Vite development server is available at `http://localhost:5173`. The example environment file points to `http://localhost:8080/api/v2`.

## Deployment

### Backend — Render

The backend is deployed as a Render web service using `backend` as its root directory. The current deployment commands are:

```bash
go build -o ./main ./cmd/api/main.go
./main
```

Configure `PORT`, `DATABASE_URL`, `ACCESS_SECRET`, `REFRESH_SECRET`, and `FRONTEND_ORIGIN` in the service environment. The production frontend origin is `https://spendgridv2.vercel.app`.

### Frontend — Vercel

| Setting | Value |
|---|---|
| Root directory | `frontend` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variable | `VITE_API_URL=https://spendgrid.onrender.com/api/v2` |

The `frontend/vercel.json` rewrite serves `index.html` for application routes so client-side routes work on direct navigation.

## API Overview

All API routes are under `/api/v2`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/user/register` | Register an account |
| POST | `/user/login` | Authenticate |
| POST | `/user/logout` | Clear auth cookies |
| GET | `/user/profile` | Retrieve profile and spending statistics |
| PUT | `/user/profile` | Update name and email |
| PUT | `/user/password` | Update password |
| GET / POST | `/expense/` | List or create expenses |
| PUT / DELETE | `/expense/:id` | Update or delete an expense |
| GET | `/expense/search?search=` | Search by text or exact amount |
| GET | `/expense/filter?category=` | Filter by category |

Supported application categories are `food`, `entertainment`, `utilities`, `transport`, `shopping`, `health`, and `others`. Expense amounts are stored as positive integer values and formatted as Indian Rupees (INR) in the frontend.

For complete request and response schemas, authentication details, and status codes, see the [live Swagger UI](https://spendgrid.onrender.com/api/v2/docs/) or [OpenAPI source](backend/docs/openapi.yaml).

## Component Documentation

- [Backend README](backend/README.md) — architecture, routes, configuration, and deployment.
- [Frontend README](frontend/README.md) — pages, client integration, development, and deployment.
