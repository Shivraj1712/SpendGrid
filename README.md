# SpendGrid v2.0

A personal expense tracker built as a full-stack monorepo with a **Go + Fiber v3 + PostgreSQL** REST API and a **React + Vite + Tailwind CSS** web application.

## Demo

![SpendGrid Demo](videos/spendgrid-demo.gif)

[Download the full 1080p MP4 with audio](videos/spendgrid-demo.mp4)

Music: “Happy Beats / Business Moves, Vol. 12” by Sascha Ende, [ende.app](https://ende.app/en), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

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
- **Search and filtering:** Client-side fuzzy search across loaded expenses by title, description, category, or amount, alongside backend text/exact-amount search and category filtering.
- **Spending summaries:** Lifetime expense total, transaction count, average expense, and category-wise totals.
- **Startup credential validation:** Fails fast on boot if `DATABASE_URL` is missing or if `ACCESS_SECRET` / `REFRESH_SECRET` are shorter than 32 characters.
- **Automated testing & CI/CD:** Go unit tests using generated interface mocks (`testify` + Mockery) across config, service, handler, and repository layers, verified via GitHub Actions on push/PR alongside backend and frontend Dockerfiles.
- **API documentation:** OpenAPI 3.0.3 specification served through Swagger UI.

## Technology Stack

| Area | Technologies |
|---|---|
| Backend language | Go 1.27.4 |
| HTTP framework | Fiber v3 |
| Database | PostgreSQL |
| Database driver | pgx/v5 and pgxpool |
| Authentication | JWT (HS256), HTTP-only cookies, bcrypt |
| Validation | go-playground/validator, startup config validation |
| Backend testing | Go `testing`, `stretchr/testify`, Mockery v2 mocks |
| Frontend | React 19 |
| Routing | React Router v7 |
| Build tool | Vite 6 |
| Styling | Tailwind CSS v4 |
| HTTP client | Axios |
| Icons | lucide-react |
| CI/CD & Containers | GitHub Actions, Docker |
| API specification | OpenAPI 3.0.3, Swagger UI |
| Hosting | Render (API), Vercel (frontend) |

## Repository Structure

```text
SpendGrid/
├── .github/workflows/ci.yml      # Automated Go tests/build and frontend build checks
├── backend/
│   ├── Dockerfile                # Multi-stage Go API container build
│   ├── cmd/api/                  # API entry point
│   ├── db/
│   │   ├── migrations/           # PostgreSQL migrations
│   │   └── schema.sql            # Schema snapshot
│   ├── docs/                     # OpenAPI specification and Swagger UI
│   └── internal/
│       ├── app/                  # Fiber setup and dependency wiring
│       ├── auth/                 # JWT and bcrypt helpers
│       ├── config/               # Environment loading, credential validation, and tests
│       ├── database/             # PostgreSQL connection pool
│       ├── handler/              # HTTP handlers and Fiber app.Test unit tests
│       ├── middleware/           # CORS, auth, logging, recovery, rate limiting
│       ├── mocks/                # Mockery-generated interface mocks
│       ├── models/               # Domain and statistics models
│       ├── repository/           # PostgreSQL queries and repository tests
│       ├── routes/               # API route registration
│       ├── service/              # Business logic and mocked unit tests
│       ├── utils/                # Shared parsing and category helpers
│       └── validator/            # Request structs and validation
├── frontend/
│   ├── Dockerfile                # Multi-stage Vite + Nginx container build
│   ├── src/
│   │   ├── api/                  # Axios client and API functions
│   │   ├── components/           # Reusable components and modals
│   │   ├── context/              # Authentication and toast state
│   │   ├── pages/                # Home, auth, dashboard, and profile pages
│   │   └── utils/                # INR/date formatters and fuzzy search
│   └── vercel.json               # SPA route rewrite
├── videos/                       # Demo video and preview thumbnail
├── Makefile
└── README.md
```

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

- [Backend README](backend/README.md) — architecture, routes, setup commands, configuration, and deployment.
- [Frontend README](frontend/README.md) — pages, client integration, setup commands, and deployment.
