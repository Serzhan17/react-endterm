# Shygyn — Personal Finance Manager

Shygyn is a React-based personal finance application for tracking income and expenses, managing monthly category budgets, and reviewing financial activity.

## Implemented features
- Firebase Authentication: signup, login, logout and persistent sessions.
- Firestore user-scoped records for transactions, budgets and categories.
- First login seeds 100 fictional transactions and starter categories for demonstration.
- Transaction create/read/update/delete.
- Transaction detail page with 7 meaningful fields.
- Search, type/category/account/date/amount filters, sorting and pagination controls; URL query parameters are preserved.
- Dashboard with income, expenses, balance, transaction count and category breakdown.
- Budget progress and overspending indication.
- Protected routes, nested layout, 404 route, lazy-loaded pages.
- Three custom hooks: `useDebounce`, `useTransactions`, `useDashboard`, plus `useBudgetInsights`.
- PWA manifest, service worker, application shell caching and offline fallback.

## Tech stack
React 18, Vite, React Router, Firebase Authentication, Cloud Firestore, Recharts.

## Setup
1. Install Node.js 20+.
2. Copy `.env.example` to `.env`.
3. Create a Firebase project at https://console.firebase.google.com.
4. Enable **Authentication → Email/Password**.
5. Create a **Cloud Firestore** database.
6. Copy Firebase web app config values into `.env`.
7. Apply `firestore.rules` in Firebase Console (Firestore → Rules).
8. Install and run:
   ```bash
   npm install
   npm run dev
   ```
9. Production build:
   ```bash
   npm run build
   ```

## Environment variables
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_API_BASE_URL` (reserved for a deployed API endpoint if you extend the project with Cloud Functions)

Do not commit `.env` or service-account keys.

## Data model
All user data is stored under `users/{uid}/`.
- `transactions`: `title`, `amount`, `type`, `category`, `date`, `accountId`, `description`, timestamps.
- `budgets`: `category`, `limit`, `month`.
- `categories`: `name`.

## Data access / API documentation
`src/services/dataService.js` is the data access layer. It exports:
- `listTransactions(uid, params)` — query by search, type, category, account, date range, amount range, sort and page.
- `getTransaction(uid, id)` — fetch one record by ID.
- `saveTransaction(uid, data, id?)` and `removeTransaction(uid, id)`.
- `listBudgets`, `saveBudget`, `removeBudget`.
- `listCategories`, `createCategory`, `deleteCategory`.
- `dashboardData(uid)`.

Firestore is queried through the Firebase SDK rather than a separately deployed REST server. Search text is currently filtered after fetching the matching query result set; for a strict server-side full-text search requirement, add a search service such as Algolia or a Cloud Function endpoint. Compound Firestore queries may require creating indexes; Firebase Console provides an index-creation link when a query needs one.

## Deployment (Firebase Hosting)
1. Install Firebase CLI: `npm install -g firebase-tools`.
2. Run `firebase login`.
3. Run `firebase init hosting` or use the included `firebase.json`; select your Firebase project and `dist` as the public directory.
4. Add the same `VITE_FIREBASE_*` values to your hosting build environment.
5. Run `npm run build` and `firebase deploy`.

The deployment and Firebase project must be configured by the project owner. This source archive does not contain private Firebase credentials or a live hosting URL.

## PWA test
Deploy to HTTPS, open the site in Chrome/Edge, install using the browser install option, then disconnect the network and reload. The service worker caches the app shell; authenticated Firestore data requires a network connection in this starter build.

## Educational limitations
This is a student prototype. It does not connect to Kaspi/Halyk, process payments, provide bank offers, or provide financial advice. Do not store card numbers, CVV, banking passwords or sensitive financial information.
