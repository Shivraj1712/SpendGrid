# SpendGrid

A full-stack personal expense management application built as a monorepo. SpendGrid combines a **Go + Fiber v3 + PostgreSQL** REST API with a **React 19 + Vite + Tailwind CSS v4** single-page application.

## Live Application

| Resource | Link |
|---|---|
| **Frontend** | https://spendgridv2.vercel.app |
| **Backend API** | https://spendgrid.onrender.com |
| **Swagger API Documentation** | https://spendgrid.onrender.com/api/v2/docs/ |
| **OpenAPI Specification** | [backend/docs/openapi.yaml](backend/docs/openapi.yaml) |

> The frontend and backend are deployed separately. The backend API is consumed by the frontend using credentialed HTTP requests and HTTP-only authentication cookies.

## Features

- **Expense management:** Create, view, update, and delete personal expenses.
- **Search and filtering:** Search expense titles and descriptions or find expenses by amount; filter by category.
- **Spending analytics:** View total spending, expense counts, and category-wise breakdowns.
- **Authentication:** JWT-based access and refresh token flow using HTTP-only cookies.
- **Account management:** View and update profile information and change account password.
- **API documentation:** OpenAPI 3.0.3 specification with Swagger UI.

## Technology Stack

| Layer | Technologies |
|---|---|
| Backend | Go, Fiber v3 |
| Database | PostgreSQL, pgx/v5 |
| Authentication | JWT, HTTP-only cookies, bcrypt |
| Frontend | React 19, React Router v7 |
| Build tooling | Vite 6 |
| Styling | Tailwind CSS v4 |
| HTTP client | Axios |
| API documentation | OpenAPI 3.0.3, Swagger UI |
| Deployment | Render (backend), Vercel (frontend) |

## Repository Structure

```text
SpendGrid/
├── backend/
│   ├── cmd/api/              # API entry point
│   ├── db/                   # SQL schema and migrations
│   ├── docs/                 # Swagger UI and OpenAPI specification
│   └── internal/
│       ├── app/              # Application setup and dependency wiring
│       ├── auth/             # JWT and password utilities
│       ├── config/           # Environment configuration
│       ├── database/         # PostgreSQL connection pool
│       ├── handler/          # HTTP handlers
│       ├── middleware/       # HTTP middleware
│       ├── models/           # Domain models
│       ├── repository/       # Database access
│       ├── routes/           # API route registration
│       ├── service/          # Business logic
│       └── validator/        # Request validation
├── frontend/
│   ├── src/
│   │   ├── api/              # API client and endpoint functions
│   │   ├── components/       # Reusable UI components
│   │   ├── context/          # Authentication and toast contexts
│   │   └── pages/            # Application pages
│   └── vercel.json           # SPA routing rewrite
├── Makefile
└── README.md
```

## Run Locally

### Prerequisites

- Go version compatible with `backend/go.mod`
- Node.js and npm
- PostgreSQL

### 1. Start the backend

From the repository root:

```bash
cd backend
```

Create `backend/.env`:

```env
PORT=8080
DATABASE_URL=postgres://user:password@localhost:5432/spendgrid?sslmode=disable
ACCESS_SECRET=replace-with-a-long-random-secret
REFRESH_SECRET=replace-with-a-different-long-random-secret
FRONTEND_ORIGIN=http://localhost:5173
```

Apply the SQL migration in `backend/db/migrations/`, then run:

```bash
go run ./cmd/api
```

The API will be available at `http://localhost:8080`.

### 2. Start the frontend

In another terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`. The default local API URL is `http://localhost:8080/api/v2`.

## Deployment

### Backend — Render

- Repository root directory: `backend`
- Build command: `go build -o server ./cmd/api`
- Start command: `./server`
- Configure `PORT`, `DATABASE_URL`, `ACCESS_SECRET`, `REFRESH_SECRET`, and `FRONTEND_ORIGIN` in the Render service environment.

### Frontend — Vercel

- Repository root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_URL=https://spendgrid.onrender.com/api/v2`.

See the component-specific guides for detailed instructions:

- [Backend documentation](backend/README.md)
- [Frontend documentation](frontend/README.md)

## API Documentation

Explore the endpoints, request schemas, response formats, and authentication requirements through the [live Swagger UI](https://spendgrid.onrender.com/api/v2/docs/).

The source OpenAPI specification is available at [backend/docs/openapi.yaml](backend/docs/openapi.yaml).

---

Built as a full-stack project to practice backend architecture, REST API development, database integration, authentication, and frontend-backend integration.
