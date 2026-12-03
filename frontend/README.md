# SpendGrid Frontend

The web client for SpendGrid, built as a React single-page application. It provides the user interface for account management, expense tracking, search, filtering, and spending analytics.

## Live Links

- **Live application:** https://spendgridv2.vercel.app
- **Backend API:** https://spendgrid.onrender.com
- **Swagger API documentation:** https://spendgrid.onrender.com/api/v2/docs/
- **Backend source and setup:** [../backend/README.md](../backend/README.md)

## Technology Stack

- React 19
- Vite 6
- React Router v7
- Tailwind CSS v4
- Axios
- lucide-react

## Features and Routes

| Route | Access | Description |
|---|---|---|
| `/` | Public | Landing page and product overview |
| `/login` | Public | User sign-in |
| `/register` | Public | Account registration |
| `/dashboard` | Protected | Spending summary, category chart, expense list, search, filters, and expense actions |
| `/profile` | Protected | Account details, profile editing, and password update |

## Project Structure

```text
frontend/
├── index.html
├── package.json
├── vite.config.js
├── vercel.json
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── api/
    │   ├── client.js       # Axios client and API configuration
    │   ├── auth.js         # Authentication and profile requests
    │   └── expenses.js     # Expense API requests
    ├── components/         # Reusable UI components and modals
    ├── context/
    │   ├── AuthContext.jsx
    │   └── ToastContext.jsx
    └── pages/
        ├── Home.jsx
        ├── Login.jsx
        ├── Register.jsx
        ├── Dashboard.jsx
        └── Profile.jsx
```

## Environment Configuration

Copy the example environment file:

```bash
cp .env.example .env
```

Set the API base URL in `.env`:

```env
VITE_API_URL=http://localhost:8080/api/v2
```

For the deployed Vercel application, configure:

```env
VITE_API_URL=https://spendgrid.onrender.com/api/v2
```

The Axios client sends credentialed requests so the browser can handle the backend's HTTP-only authentication cookies. The application does not store JWTs in local or session storage.

## Local Development

### Prerequisites

- Node.js
- npm

Install dependencies and start the Vite development server:

```bash
npm install
npm run dev
```

The frontend is available at `http://localhost:5173`.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |

## Deployment — Vercel

The frontend is deployed on Vercel.

| Setting | Value |
|---|---|
| Root Directory | `frontend` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Environment Variable | `VITE_API_URL=https://spendgrid.onrender.com/api/v2` |

The `vercel.json` rewrite sends application routes to `index.html`, allowing client-side routes such as `/dashboard` and `/profile` to load directly.

**Live application:** https://spendgridv2.vercel.app

---

Return to the [main SpendGrid README](../README.md).
