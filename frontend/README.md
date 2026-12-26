# SpendGrid Frontend

The SpendGrid frontend is a **React 19 single-page application** built with Vite 6 and Tailwind CSS v4. It provides the browser interface for authentication, expense management, search, category filtering, profile management, and spending summaries.

## Live Resources

- **Application:** https://spendgridv2.vercel.app
- **Backend API:** https://spendgrid.onrender.com
- **API base path:** `https://spendgrid.onrender.com/api/v2`
- **Swagger UI:** https://spendgrid.onrender.com/api/v2/docs/
- **Backend setup:** [../backend/README.md](../backend/README.md)

## Technology

- React 19 and React DOM
- Vite 6
- React Router v7
- Tailwind CSS v4 with the Vite plugin
- Axios
- lucide-react icons
- Browser Fetch/HTTP behavior through Axios with credentialed requests

## Application Routes

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Landing page and product overview |
| `/login` | Public | Sign in |
| `/register` | Public | Create an account |
| `/dashboard` | Protected | Expense totals, average, category filter, fuzzy search, and expense CRUD |
| `/profile` | Protected | Account details, spending analytics, profile editing, and password update |

Protected routes are wrapped in an authentication-aware layout. The authentication context attempts to restore the current session by requesting the user's profile when the application starts.

## Features

### Authentication and account state

- Registration, login (including a one-click Demo Account option on `/login`), and logout through the backend API.
- Authentication state managed through React Context.
- Session restoration using the backend's HTTP-only cookies.
- Protected route handling and redirect to sign-in when authentication is no longer valid.
- Profile detail and password update flows.
- JWTs are not copied into localStorage or sessionStorage.

### Expense dashboard

- Lifetime spend, total transaction count, and average expense.
- Create, edit, and delete expense workflows using modal components.
- Category filtering through the backend API.
- Client-side fuzzy search over the currently loaded expense list. Matching considers title, description, category, and amount; it does not issue a backend search request.
- A matching-view total calculated from the currently visible expenses.
- Toast feedback for successful and failed operations.

### Profile and analytics

- User name, email, and membership date.
- Lifetime spending and expense count.
- Average expense and highest-spend category.
- Category chart and category ledger summary.
- Profile editing and password update.

### Formatting

- Currency uses Indian Rupees (INR) with the `en-IN` locale.
- Date formatting uses the `en-IN` locale.
- Category labels and metadata are centralized in `src/utils/formatters.js`.

## Project Structure

```text
frontend/
├── Dockerfile
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── vercel.json
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── api/
    │   ├── client.js              # Axios base URL, credentials, error handling
    │   ├── auth.js                # Auth and profile endpoint functions
    │   └── expenses.js            # Expense endpoint functions and categories
    ├── components/
    │   ├── CategoryChart.jsx
    │   ├── ChangePasswordModal.jsx
    │   ├── DeleteExpenseModal.jsx
    │   ├── EditProfileModal.jsx
    │   ├── ExpenseFormModal.jsx
    │   ├── ExpenseList.jsx
    │   ├── Modal.jsx
    │   ├── Navbar.jsx
    │   └── ProtectedRoute.jsx
    ├── context/
    │   ├── AuthContext.jsx
    │   └── ToastContext.jsx
    ├── pages/
    │   ├── Home.jsx
    │   ├── Login.jsx
    │   ├── Register.jsx
    │   ├── Dashboard.jsx
    │   └── Profile.jsx
    └── utils/
        ├── formatters.js
        └── fuzzySearch.js
```

## API Integration

The Axios instance is configured in `src/api/client.js`.

- Base URL comes from `VITE_API_URL`.
- If the value does not end in `/api/v2`, the client appends that path.
- Requests use `withCredentials: true` so the browser sends and receives the backend's HTTP-only authentication cookies.
- Response errors are normalized into user-facing messages.
- A 401 response clears authentication state and redirects protected application views to `/login` (unless a request explicitly opts out).

Endpoint wrappers are organized in `src/api/auth.js` and `src/api/expenses.js`.

### Backend endpoints consumed

| Method | Endpoint | Frontend use |
|---|---|---|
| POST | `/user/register` | Registration |
| POST | `/user/login` | Login |
| POST | `/user/logout` | Logout |
| GET | `/user/profile` | Session restoration and profile analytics |
| PUT | `/user/profile` | Update account details |
| PUT | `/user/password` | Update password |
| GET | `/expense/` | Load expenses |
| POST | `/expense/` | Create expense |
| PUT | `/expense/:id` | Update expense |
| DELETE | `/expense/:id` | Delete expense |
| GET | `/expense/filter?category=` | Load category-filtered expenses |

The backend also exposes a search endpoint, but the dashboard's current search input uses `fuzzySearchExpenses` locally against the loaded list.

## Environment Configuration

Copy the example file:

```bash
cp .env.example .env
```

For local development:

```env
VITE_API_URL=http://localhost:8080/api/v2
```

For the deployed application:

```env
VITE_API_URL=https://spendgrid.onrender.com/api/v2
```

Set the production value in the Vercel project environment settings and trigger a new frontend deployment after changing it. Do not put backend secrets or database credentials in Vite environment variables; variables prefixed with `VITE_` are exposed to browser code.

## Local Development

### Prerequisites

- Node.js
- npm
- A running SpendGrid backend (local or deployed)

Install dependencies and start Vite:

```bash
cd frontend
npm install
npm run dev
```

The development server runs at `http://localhost:5173`.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle in `dist/` |
| `npm run preview` | Preview the production build locally |

Run a production build before deploying:

```bash
npm run build
```

## Deployment — Vercel & CI

GitHub Actions (`.github/workflows/ci.yml`) verifies `npm ci` and `npm run build` automatically on pushes to `main` and `v2.0`, and pull requests targeting `main`. A multi-stage container build (`frontend/Dockerfile`) is also included alongside Vercel deployment.

The frontend is deployed on Vercel.

| Setting | Value |
|---|---|
| Root directory | `frontend` |
| Framework/build tool | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |
| Production API URL | `https://spendgrid.onrender.com/api/v2` |

The `vercel.json` rewrite routes application paths to `/index.html`, allowing React Router URLs such as `/dashboard` and `/profile` to load directly.

**Live application:** https://spendgridv2.vercel.app

---

[Return to the main SpendGrid README](../README.md)
