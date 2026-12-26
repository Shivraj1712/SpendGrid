# SpendGrid Backend

The SpendGrid backend is a REST API written in **Go 1.27.4** with **Fiber v3** and **PostgreSQL**. It follows a layered design that separates HTTP handlers, application services, repositories, domain models, and request validation.

## Live Resources

- **API:** https://spendgrid.onrender.com
- **API base path:** `https://spendgrid.onrender.com/api/v2`
- **Swagger UI:** https://spendgrid.onrender.com/api/v2/docs/
- **OpenAPI specification:** [docs/openapi.yaml](docs/openapi.yaml)
- **Frontend:** https://spendgridv2.vercel.app

## Technology

- Go 1.27.4
- Fiber v3
- PostgreSQL with pgx/v5 and pgxpool
- JWT v5 using HS256
- HTTP-only cookies for authentication tokens
- bcrypt password hashing (`golang.org/x/crypto/bcrypt`)
- go-playground/validator v10
- Go `testing`, `stretchr/testify`, and Mockery v2 interface mocks
- OpenAPI 3.0.3 and Swagger UI
- Docker and GitHub Actions CI

## Architecture

```text
backend/
├── Dockerfile                   # Multi-stage Go + Alpine container build
├── cmd/
│   └── api/
│       └── main.go              # Entry point, config check, and graceful shutdown
├── db/
│   ├── migrations/              # Versioned SQL migrations
│   └── schema.sql               # Schema snapshot
├── docs/
│   ├── index.html               # Swagger UI entry page
│   └── openapi.yaml             # API contract
└── internal/
    ├── app/                     # Fiber setup and dependency wiring
    ├── auth/                    # JWT provider and bcrypt helpers
    ├── config/                  # Environment loading, credential validation, and tests
    ├── database/                # PostgreSQL pool initialization
    ├── handler/                 # HTTP handlers and Fiber app.Test unit tests
    ├── middleware/              # CORS, auth, logging, recovery, rate limiting
    ├── mocks/                   # Mockery-generated mocks for services, repos, and tokens
    ├── models/                  # User, expense, and statistics models
    ├── repository/              # SQL queries, persistence, and unit/integration skeletons
    ├── routes/                  # Route registration
    ├── service/                 # Business logic and mocked unit tests
    ├── utils/                   # UUID, integer, and category helpers
    └── validator/               # Request structs and validation
```

### Request flow

```text
HTTP Request
    ↓
Fiber Middleware
    ↓
Route + Authentication (protected routes)
    ↓
Handler (bind and validate request)
    ↓
Service (business rules)
    ↓
Repository (parameterized PostgreSQL queries)
    ↓
PostgreSQL
```

Repositories are injected into services through interfaces, and services are injected into handlers. The application composition is centralized in `internal/app`.

## Features

### Authentication and account management

- User registration and login.
- Logout by expiring authentication cookies.
- Profile retrieval, including lifetime and category spending statistics.
- Profile name/email updates.
- Password updates using bcrypt hashes.
- JWT access tokens with a 15-minute lifetime and refresh tokens with a 72-hour lifetime.
- HTTP-only, Secure, SameSite=None cookies for cross-origin production requests. The refresh token is issued on login/registration; protected requests can use it to rotate the access and refresh token pair.

### Expense management

- Create, list, update, and delete expenses.
- Every expense query is scoped to the authenticated user.
- Search by case-insensitive substring in title or description.
- Numeric search input is parsed as an integer and matched against the exact amount.
- Filter expenses by supported category.
- Aggregate lifetime spending and category-wise totals.

### Middleware and runtime behavior

- Credentialed CORS for the configured frontend origin.
- Request IDs and structured JSON request logs.
- Panic recovery and a consistent JSON error response.
- Global rate limiting configured for 60 requests per minute.
- Request body limit of 5 MiB.
- PostgreSQL connection pool with an initial connectivity check.
- Graceful shutdown with a 10-second timeout and database-pool cleanup.

## API Routes

Base path: `/api/v2`.

### User routes

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/user/register` | Public | Create an account and issue a refresh cookie |
| POST | `/user/login` | Public | Authenticate and issue a refresh cookie |
| POST | `/user/logout` | Authenticated | Expire access and refresh cookies |
| GET | `/user/profile` | Authenticated | Return profile and spending statistics |
| PUT | `/user/profile` | Authenticated | Update name and email |
| PUT | `/user/password` | Authenticated | Hash and update the password |

### Expense routes

All expense routes require authentication.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/expense/` | List the current user's expenses, newest first |
| POST | `/expense/` | Create an expense |
| PUT | `/expense/:id` | Update an expense owned by the current user |
| DELETE | `/expense/:id` | Delete an expense owned by the current user |
| GET | `/expense/search?search=` | Search title/description or exact numeric amount |
| GET | `/expense/filter?category=` | Filter by category |

### Supported categories

`food`, `entertainment`, `utilities`, `transport`, `shopping`, `health`, and `others`.

### Request validation

The request structs in `internal/validator/requests.go` enforce:

| Request field | Validation |
|---|---|
| Name | Required, minimum 1 character |
| Email | Required, valid email |
| Password | Required, minimum 8 characters |
| Expense title | Required, 3–50 characters |
| Expense description | Required |
| Expense category | Required; category allow-list is applied by category filter and update handling |
| Expense amount | Required, positive int64 |

The database also enforces non-empty user names/emails and positive expense amounts. Expense amounts are stored as integer rupees in a PostgreSQL `BIGINT`.

For exact response shapes, error codes, and schema definitions, use the [OpenAPI specification](docs/openapi.yaml) or [live Swagger UI](https://spendgrid.onrender.com/api/v2/docs/).

## Environment Configuration

Create `.env` in the `backend/` directory for local development:

```env
PORT=8080
DATABASE_URL=postgres://user:password@localhost:5432/spendgrid?sslmode=disable
ACCESS_SECRET=replace-with-at-least-32-chars-access-secret
REFRESH_SECRET=replace-with-at-least-32-chars-refresh-secret
FRONTEND_ORIGIN=http://localhost:5173
```

| Variable | Purpose | Requirement / Default |
|---|---|---|
| `PORT` | HTTP listening port | Default `8080` |
| `DATABASE_URL` | PostgreSQL connection string | Required (non-empty) |
| `ACCESS_SECRET` | Access JWT signing secret | Required, minimum 32 characters |
| `REFRESH_SECRET` | Refresh JWT signing secret | Required, minimum 32 characters |
| `FRONTEND_ORIGIN` | Allowed credentialed CORS origin | Default `http://localhost:5173` |

`config.Fetch()` validates required credentials at startup via `validate()` using `errors.Join`—exiting immediately in `cmd/api/main.go` if `DATABASE_URL` is empty or either JWT secret is shorter than 32 characters. Never commit real database credentials or JWT secrets, and keep `ACCESS_SECRET` and `REFRESH_SECRET` distinct in production.

## Database

The initial migration is:

`db/migrations/20261128120101_init_schema.sql`

It creates:

- `users`: UUID primary key, name, unique email, bcrypt password hash, creation/update timestamps.
- `expenses`: UUID primary key, user foreign key with cascade delete, title, description, category, integer amount, creation/update timestamps.
- Indexes for user-scoped chronological expense listing and category filtering.

Apply the migration to an empty development database before starting the API. Do not run destructive schema or demo-seed scripts against production data.

## Local Development

### Prerequisites

- Go 1.27.4 or a compatible toolchain
- PostgreSQL

From the repository root:

```bash
cd backend
go mod download
```

Create the database, apply the migration, configure `.env`, then start the server:

```bash
go run ./cmd/api
```

The API listens on `http://localhost:8080`. Local Swagger UI is available at `http://localhost:8080/api/v2/docs/`.

## Testing & CI

Unit tests use Go's `testing` package, `github.com/stretchr/testify`, and Mockery-generated interface mocks in `internal/mocks/`:

- **`internal/config/config_test.go`:** Tests default fallbacks, env overrides, and fail-fast credential validation (`Fetch()` and `validate()`).
- **`internal/service/*_test.go`:** Tests user auth/signup/profile/update flows and expense CRUD/search/filter routing against mocked `UserRepoInterface`, `ExpenseRepoInterface`, and `TokenInterface`.
- **`internal/handler/*_test.go`:** Tests HTTP status codes, request validation, JSON payloads, and HTTP-only cookie handling via Fiber's `app.Test` with mocked `UserServInterface` and `ExpenseServInterface`.
- **`internal/repository/*_test.go`:** Verifies repository constructors and empty-input guards (`UpdateUserDetails` returning `fiber.ErrBadRequest`); DB-querying methods skip cleanly when run without a live PostgreSQL instance.

Run tests and static checks locally without needing a `.env` file or running database:

```bash
cd backend
go test -v ./...
go vet ./...
```

GitHub Actions (`.github/workflows/ci.yml`) runs `go test ./...` and `go build ./cmd/api` automatically on pushes to `main` and `v2.0`, and pull requests targeting `main`.

## Deployment — Render

The current Render service uses the `backend` directory as its root.

| Setting | Value |
|---|---|
| Root directory | `backend` |
| Build command | `go build -o ./main ./cmd/api/main.go` |
| Start command | `./main` |

Configure `PORT`, `DATABASE_URL`, `ACCESS_SECRET`, `REFRESH_SECRET`, and `FRONTEND_ORIGIN` in the Render environment. Set `FRONTEND_ORIGIN` to `https://spendgridv2.vercel.app` for the deployed frontend.

**Deployed API:** https://spendgrid.onrender.com

---

[Return to the main SpendGrid README](../README.md)
