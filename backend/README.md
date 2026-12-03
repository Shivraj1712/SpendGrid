# SpendGrid Backend

The REST API powering SpendGrid. Built with **Go**, **Fiber v3**, and **PostgreSQL**, using `pgx/v5` for database access and a layered handler–service–repository structure.

## Live Links

- **Deployed API:** https://spendgrid.onrender.com
- **Swagger UI:** https://spendgrid.onrender.com/api/v2/docs/
- **OpenAPI specification:** [docs/openapi.yaml](docs/openapi.yaml)
- **Frontend application:** https://spendgridv2.vercel.app

## Technology Stack

- Go
- Fiber v3
- PostgreSQL with pgx/v5 connection pooling
- JWT access and refresh tokens
- HTTP-only cookies
- bcrypt password hashing
- go-playground/validator
- OpenAPI 3.0.3 and Swagger UI

## Architecture

```text
backend/
├── cmd/api/main.go
├── db/
│   ├── migrations/
│   └── schema.sql
├── docs/
│   ├── index.html
│   └── openapi.yaml
└── internal/
    ├── app/          # Fiber setup, database and dependency wiring
    ├── auth/         # JWT and password utilities
    ├── config/       # Environment configuration
    ├── database/     # PostgreSQL connection pool
    ├── handler/      # HTTP request handlers
    ├── middleware/   # CORS, authentication, logging, recovery and rate limiting
    ├── models/       # User, expense and statistics models
    ├── repository/   # PostgreSQL queries
    ├── routes/       # Route registration
    ├── service/      # Application/business logic
    ├── utils/        # Shared helpers
    └── validator/    # Request validation
```

The application separates HTTP concerns, business logic, and database access. Constructors inject repository and service dependencies through interfaces, keeping layers independently testable.

## Features

- User registration, login, logout, and profile management.
- JWT access/refresh token authentication through HTTP-only cookies.
- bcrypt password hashing.
- Expense creation, listing, updating, and deletion.
- User-scoped expense search and category filtering.
- Total spending and category-wise statistics.
- Request IDs, structured JSON logging, panic recovery, CORS, and rate limiting.
- OpenAPI specification served with Swagger UI.

## API Routes

Base path: `/api/v2`

### User routes

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/user/register` | Public | Register an account |
| POST | `/user/login` | Public | Authenticate an account |
| POST | `/user/logout` | Authenticated | Clear authentication cookies |
| GET | `/user/profile` | Authenticated | Retrieve profile and spending statistics |
| PUT | `/user/profile` | Authenticated | Update profile details |
| PUT | `/user/password` | Authenticated | Change account password |

### Expense routes

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/expense/` | Authenticated | List the current user's expenses |
| POST | `/expense/` | Authenticated | Create an expense |
| PUT | `/expense/:id` | Authenticated | Update an expense |
| DELETE | `/expense/:id` | Authenticated | Delete an expense |
| GET | `/expense/search?search=` | Authenticated | Search expenses |
| GET | `/expense/filter?category=` | Authenticated | Filter by category |

Supported categories: `food`, `entertainment`, `utilities`, `transport`, `shopping`, `health`, and `others`.

For exact request/response schemas and status codes, use the [Swagger documentation](https://spendgrid.onrender.com/api/v2/docs/).

## Environment Variables

Create a `.env` file in the `backend/` directory for local development:

```env
PORT=8080
DATABASE_URL=postgres://user:password@localhost:5432/spendgrid?sslmode=disable
ACCESS_SECRET=replace-with-a-long-random-secret
REFRESH_SECRET=replace-with-a-different-long-random-secret
FRONTEND_ORIGIN=http://localhost:5173
```

| Variable | Purpose |
|---|---|
| `PORT` | HTTP server port |
| `DATABASE_URL` | PostgreSQL connection string |
| `ACCESS_SECRET` | JWT access-token signing secret |
| `REFRESH_SECRET` | JWT refresh-token signing secret |
| `FRONTEND_ORIGIN` | Allowed frontend origin for credentialed CORS |

Never commit real credentials or production secrets.

## Local Development

### Prerequisites

- Go version specified in `go.mod`
- PostgreSQL

1. Create a PostgreSQL database.
2. Apply the SQL migration in `db/migrations/`.
3. Configure the environment variables.
4. From the `backend/` directory, run:

```bash
go mod download
go run ./cmd/api
```

The API runs on `http://localhost:8080`. Local Swagger UI is available at `http://localhost:8080/api/v2/docs/`.

## Deployment — Render

The backend is deployed as a Render web service.

| Setting | Value |
|---|---|
| Root Directory | `backend` |
| Build Command | `go build -o server ./cmd/api` |
| Start Command | `./server` |

Set the environment variables listed above in the Render service's Environment section. For production, set `FRONTEND_ORIGIN` to `https://spendgridv2.vercel.app` and use secure database credentials and distinct, strong JWT secrets.

**Live service:** https://spendgrid.onrender.com

---

Return to the [main SpendGrid README](../README.md).
