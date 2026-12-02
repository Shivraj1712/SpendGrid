# SpendGrid Backend

REST API for SpendGrid v2.0 built with **Go**, **Fiber v3**, and **PostgreSQL** (`pgxpool`), featuring layered architecture, structured JSON logging, rate limiting, and HTTP-only JWT cookie authentication.

---

## Architecture & Directory Layout

```text
backend/
├── cmd/api/main.go               # Server entrypoint, JSON logger, graceful shutdown
├── db/
│   ├── migrations/               # SQL schema migrations (users, expenses, indexes)
│   └── schema.sql
├── docs/
│   ├── index.html                # Swagger UI served at /api/v2/docs/
│   └── openapi.yaml              # OpenAPI 3.0.3 specification
└── internal/
    ├── app/app.go                # Fiber setup, proxy config, DB pool, routes, hooks
    ├── auth/                     # HS256 JWT generation/verification & bcrypt hashing
    ├── config/config.go          # Environment variable loader
    ├── database/postgres.go      # pgxpool setup & startup ping check
    ├── handler/                  # HTTP handlers for user & expense routes
    ├── middleware/middleware.go  # CORS, request logger, recover, error handler, rate limiter, auth
    ├── models/                   # Domain structs & aggregate stats models
    ├── repository/               # PostgreSQL queries via pgx/v5
    ├── routes/                   # Route group definitions (/api/v2/user, /api/v2/expense)
    ├── service/                  # Business logic layer
    ├── utils/helper.go           # Parsing & category validation helpers
    └── validator/                # Request structs & go-playground/validator wiring
```

---

## Environment Variables

Create `backend/.env` for local development (or configure these in your hosting dashboard):

```env
PORT=8080
DATABASE_URL=postgres://user:password@localhost:5432/spendgrid?sslmode=disable
ACCESS_SECRET=replace-with-random-access-secret
REFRESH_SECRET=replace-with-random-refresh-secret
FRONTEND_ORIGIN=http://localhost:5173
```

- `FRONTEND_ORIGIN` must match the exact frontend origin (no trailing slash) for credentialed CORS cookies.

---

## Running Locally

1. Apply the initial SQL migration in `db/migrations/20261128120101_init_schema.sql` to your PostgreSQL database.
2. Start the server from `backend/`:

```bash
go run ./cmd/api
```

Or with `air` hot reload:

```bash
air
```

Swagger UI is available at `http://localhost:8080/api/v2/docs/` while the server is running.

---

## API Routes

### User (`/api/v2/user`)
| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/register` | Public | Register user and set `SpendGrid_RefreshToken` cookie |
| `POST` | `/login` | Public | Authenticate user and set `SpendGrid_RefreshToken` cookie |
| `POST` | `/logout` | Cookie | Expire access & refresh cookies |
| `GET` | `/profile` | Cookie | Fetch user details, `total_stats`, and `category_stats` |
| `PUT` | `/profile` | Cookie | Update `name` and `email` |
| `PUT` | `/password` | Cookie | Update password (min 8 chars) |

### Expense (`/api/v2/expense`)
| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Cookie | List all expenses for the authenticated user |
| `POST` | `/` | Cookie | Create a new expense |
| `PUT` | `/:id` | Cookie | Update an expense by UUID |
| `DELETE` | `/:id` | Cookie | Delete an expense by UUID |
| `GET` | `/search?search=` | Cookie | Search by title/description or exact integer amount |
| `GET` | `/filter?category=` | Cookie | Filter by one of the 7 supported categories |

Supported categories: `food`, `entertainment`, `utilities`, `transport`, `shopping`, `health`, `others`.

---

## Deployment Notes (Render)

- Set **Root Directory** to `backend` so `./docs` resolves correctly.
- **Build Command:** `go build -o server ./cmd/api`
- **Start Command:** `./server`
- Auth cookies use `Secure: true` and `SameSite=None` for cross-origin HTTPS requests from Vercel, and Fiber is configured with `TrustProxy: true`, `ProxyHeader: X-Forwarded-For`, and `TrustProxyConfig` (`Private`, `LinkLocal`) for rate limiting behind a reverse proxy.

