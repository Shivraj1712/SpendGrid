
# SpendGrid — Frontend Project Context

## 1. Product Overview

SpendGrid is a personal expense and income management application.

Its purpose is to help users:

- Track income.
- Track expenses.
- Manage financial transactions.
- Understand spending patterns.
- Monitor financial summaries.
- View financial analytics.
- Organize personal financial information.

The frontend should make financial management simple and understandable.

## 2. Technology Stack

The existing project uses:

- React 19
- Vite 6
- React Router 7
- Tailwind CSS 4
- Axios

Inspect the actual repository before making assumptions about the implementation.

Do not replace the existing stack without a compelling technical reason.

## 3. Existing Architecture

The project already has an established frontend architecture.

Inspect the following before modifying anything:

- Application entry point.
- Routing configuration.
- Authentication context.
- API client and Axios configuration.
- Existing pages.
- Existing reusable components.
- Existing hooks.
- Existing styling system.
- Environment configuration.

Preserve the existing architecture wherever possible.

Do not create duplicate authentication providers, API clients, or application contexts.

## 4. Backend Integration

SpendGrid communicates with a Go backend.

Production backend:

https://spendgrid.onrender.com

API base URL:

https://spendgrid.onrender.com/api/v2

Swagger documentation:

https://spendgrid.onrender.com/api/v2/docs/

Frontend API configuration is controlled through:

`VITE_API_URL`

Do not hardcode production URLs into individual components.

Use the existing API client.

Preserve the existing request and response structures.

## 5. Authentication

The backend uses JWT authentication with HTTP-only cookies.

The frontend must preserve the existing authentication flow.

Requirements:

- Preserve login.
- Preserve registration.
- Preserve logout.
- Preserve authenticated route protection.
- Preserve session handling.
- Preserve credentialed API requests.
- Handle expired sessions gracefully.

Do not move authentication tokens into localStorage or sessionStorage.

Do not change backend authentication behaviour.

## 6. Currency and Locale

SpendGrid targets Indian users.

Default currency:

- Currency name: Indian Rupee.
- Currency code: INR.
- Symbol: ₹.
- Locale: en-IN.

All financial amounts should use Indian number formatting.

Create or reuse a central formatting utility.

Do not modify the backend's financial storage format or API contracts just to change currency display.

If the application currently contains a configurable currency feature, inspect it before changing defaults.

## 7. Existing Functionality

Inspect and preserve all existing features and routes.

Do not assume the following list is exhaustive:

- Dashboard.
- Authentication.
- Transactions.
- Income and expense management.
- Transaction filtering.
- Search.
- Analytics.
- Settings.
- User-related functionality.

Discover the actual available features from the source code.

Do not remove any existing functionality during redesign.

## 8. UI Redesign Goals

The frontend should receive a complete visual refresh.

Priorities:

1. Dashboard visual hierarchy.
2. Navigation and application shell.
3. Financial summary cards.
4. Transaction management.
5. Forms and input components.
6. Charts and analytics.
7. Empty and loading states.
8. Error handling and notifications.
9. Responsive layouts.

Follow `Design.md` for all visual decisions.

## 9. API and State Management

Preserve the current API integration approach.

Requirements:

- Keep API calls outside presentation-only components where practical.
- Reuse existing hooks and services.
- Preserve existing state management.
- Handle loading states.
- Handle empty responses.
- Handle failed requests.
- Prevent duplicate submissions.
- Display accurate data from the backend.

Never replace real financial data with fabricated examples in production screens.

## 10. Deployment

The frontend is deployed on Vercel.

The production frontend currently uses:

`https://spendgridv2.vercel.app`

Production API configuration:

`VITE_API_URL=https://spendgrid.onrender.com/api/v2`

Do not modify deployment settings unless explicitly necessary.

If the backend URL changes, explain the required Vercel environment variable update.

## 11. Important Constraints

This is a UI redesign, not a backend rewrite.

Do not:

- Change API endpoint names.
- Change authentication contracts.
- Change database schemas.
- Change financial calculations without evidence of a bug.
- Remove working features.
- Replace real data with static data.
- Introduce unnecessary dependencies.
- Commit secrets or environment files.

## 12. Definition of Done

The frontend redesign is complete when:

- Existing features still work.
- All existing routes work.
- The design system is consistently applied.
- INR formatting is consistent.
- Icons are consistent.
- Toast notifications work.
- Animations are polished and accessible.
- Mobile layouts are usable.
- API integration remains functional.
- Production build succeeds.
- No significant console errors remain.
