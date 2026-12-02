# SpendGrid Frontend

Single-page web application for SpendGrid v2.0 built with **React 19**, **Vite 6**, **React Router v7**, **Axios**, and **Tailwind CSS v4**.

---

## Features & Routes

| Route | Access | Page | Purpose |
| --- | --- | --- | --- |
| `/` | Public | `Home.jsx` | Product overview, feature highlights, and session-aware CTAs |
| `/login` | Public | `Login.jsx` | Email & password sign-in (redirects to `/dashboard` if signed in) |
| `/register` | Public | `Register.jsx` | Account registration (redirects to `/dashboard` if signed in) |
| `/dashboard` | Protected | `Dashboard.jsx` | Total stats, category chart, search, category filters, and expense CRUD modals |
| `/profile` | Protected | `Profile.jsx` | Account summary with modals for editing profile details and changing password |

---

## Directory Layout

```text
frontend/
├── .env.example                 # Safe placeholder for VITE_API_URL
├── index.html
├── package.json
├── vercel.json                  # SPA catch-all rewrite to /index.html
├── vite.config.js
└── src/
    ├── App.jsx                  # Router & ProtectedLayout setup
    ├── main.jsx
    ├── index.css                # Tailwind CSS v4 entry
    ├── api/
    │   ├── client.js            # Axios instance (withCredentials: true) & 401 handler
    │   ├── auth.js              # User auth, profile, and password API calls
    │   └── expenses.js          # Expense CRUD, search, and filter API calls
    ├── context/
    │   └── AuthContext.jsx      # Cookie-backed session hydration & user/profile state
    ├── components/
    │   ├── Navbar.jsx           # Persistent nav bar on protected routes
    │   ├── ProtectedRoute.jsx   # Auth guard for /dashboard and /profile
    │   ├── CategoryChart.jsx    # SVG donut chart & per-category breakdown
    │   ├── ExpenseList.jsx      # Expense cards keyed by expense_id
    │   ├── Modal.jsx            # Shared dialog wrapper (Escape/backdrop close)
    │   ├── ExpenseFormModal.jsx # Create & edit expense modal with validation
    │   ├── DeleteExpenseModal.jsx
    │   ├── EditProfileModal.jsx
    │   └── ChangePasswordModal.jsx
    └── pages/
        ├── Home.jsx
        ├── Login.jsx
        ├── Register.jsx
        ├── Dashboard.jsx
        └── Profile.jsx
```

---

## Environment Configuration

Copy `.env.example` to `.env` for local development:

```bash
cp .env.example .env
```

`.env.example`:

```env
VITE_API_URL=http://localhost:8080/api/v2
```

- All API requests use `withCredentials: true` so the backend's HTTP-only cookies are sent automatically. No JWTs are stored in `localStorage` or `sessionStorage`.

---

## Scripts

```bash
npm install      # Install dependencies
npm run dev      # Start Vite dev server (http://localhost:5173)
npm run build    # Production build into dist/
npm run preview  # Preview the production build locally
```

---

## Deployment (Vercel)

1. Import the repository in Vercel with **Root Directory** set to `frontend`.
2. Add the environment variable `VITE_API_URL` pointing to your deployed backend base URL (e.g. `https://<your-backend-host>/api/v2`).
3. [vercel.json](vercel.json) rewrites all routes (`/(.*)`) to `/index.html` so direct refreshes on `/dashboard`, `/profile`, `/login`, or `/register` resolve cleanly.

