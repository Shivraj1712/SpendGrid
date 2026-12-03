
# SpendGrid Frontend — Agent Instructions

## 1. Project Objective

Redesign the SpendGrid frontend into a polished, modern personal finance management application.

The goal is to improve the complete user experience, visual consistency, accessibility, responsiveness, and interaction quality without breaking existing functionality.

The result should feel like a professionally designed financial SaaS product.

## 2. Read Before Making Changes

Before modifying code, read:

- `Design.md`
- `Context.md`
- Existing `package.json`
- Existing application structure
- Existing routing configuration
- Existing API and authentication implementation

Understand the current implementation before changing it.

Do not assume that a component, route, API endpoint, or dependency exists without inspecting the code.

## 3. Non-Negotiable Rules

- Preserve all existing backend API contracts.
- Do not modify backend code.
- Preserve existing authentication and authorization logic.
- Preserve existing routes and application functionality.
- Do not remove working features just to simplify the redesign.
- Do not replace real API data with mock data.
- Do not hardcode financial information.
- Do not introduce unnecessary dependencies.
- Do not expose secrets or environment variables.
- Do not change database or backend business logic.
- Do not break existing deployment configuration.

If an API compatibility issue is discovered, document it instead of silently changing the contract.

## 4. Design System

Follow `Design.md` as the source of truth for:

- Colour palette
- Typography
- Spacing
- Layout
- Component styling
- Buttons
- Cards
- Forms
- Tables
- Icons
- Animations
- Toast notifications

Avoid introducing unrelated colours or inconsistent component styles.

## 5. Currency and Number Formatting

SpendGrid is an Indian personal finance application.

Use INR as the default and consistent currency throughout the application.

Requirements:

- Display the Indian Rupee symbol (₹).
- Use Indian number formatting.
- Format amounts using `en-IN`.
- Use appropriate Indian digit grouping.
- Display financial values consistently in cards, charts, tables, forms, and transaction details.

Example:

- ₹1,000
- ₹25,500
- ₹1,25,000
- ₹12,50,000

Use JavaScript `Intl.NumberFormat` instead of manually inserting commas.

Do not change API values, database precision, or transaction calculations simply to change their display format.

## 6. Icons

Use Lucide React consistently.

Requirements:

- Prefer meaningful icons over emojis.
- Use consistent stroke width and sizing.
- Use the same icon for the same action throughout the application.
- Add accessible labels to icon-only buttons.
- Avoid mixing unrelated icon libraries.
- Avoid unnecessary decorative icons.

Inspect existing dependencies before installing Lucide React.

## 7. Animations and Interactions

Implement subtle, purposeful animations.

Include:

- Page transitions where appropriate.
- Dashboard card entrance animations.
- Button hover and active states.
- Dropdown and modal transitions.
- Smooth chart transitions.
- Loading skeletons.
- Toast entrance and exit animations.

Animations must not interfere with usability.

Respect `prefers-reduced-motion`.

Avoid excessive animation, bouncing, distracting effects, and unnecessary transitions.

## 8. Toast Notifications

Provide consistent feedback for:

- Successful transactions.
- Failed transactions.
- Transaction updates.
- Transaction deletions.
- Authentication events.
- Form validation.
- Network and server errors.

Avoid duplicate notifications.

Do not display success notifications before the corresponding API operation succeeds.

Use the existing notification implementation if one exists. Otherwise, evaluate Sonner.

## 9. Responsive Design

The application must work correctly on:

- Desktop
- Laptop
- Tablet
- Mobile

Pay particular attention to:

- Navigation
- Dashboard cards
- Charts
- Transaction tables
- Forms
- Dialogs
- Dropdowns

Avoid horizontal overflow and unusable mobile layouts.

## 10. Code Quality

- Reuse existing components where appropriate.
- Extract reusable UI components when useful.
- Keep business logic separate from presentation.
- Avoid unnecessary prop drilling.
- Use clear component and variable names.
- Keep components maintainable.
- Avoid duplicated formatting logic.
- Handle loading, empty, success, and error states.
- Preserve existing TypeScript or JavaScript conventions.

## 11. Testing

After implementation:

- Verify every existing route.
- Test authentication flows.
- Test transaction CRUD operations.
- Test dashboard data rendering.
- Test filters and search.
- Test API error handling.
- Test mobile responsiveness.
- Check browser console errors.
- Check build output.

Do not claim something is tested unless it has actually been tested.

## 12. Final Report

When finished, provide:

1. Summary of visual changes.
2. Components created or modified.
3. Dependencies added or removed.
4. Existing functionality preserved.
5. API integration issues discovered.
6. Tests performed and their results.
7. Remaining limitations.

Do not stop after redesigning only the dashboard. The entire existing application should have a consistent visual system.
