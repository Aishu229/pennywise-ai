# PennyWise AI — Personal Finance Tracker + What-If Studio

A responsive personal finance tracker paired with a **7-simulator deterministic What-If Studio**, built with **React 18+ (Vite)**, **Tailwind CSS v4**, **Recharts**, **Lucide React**, and **Firebase (Authentication + Cloud Firestore)**, pre-configured for one-click deployment on **Netlify**.

## Features

- **Core Expense Tracker**
  - **Dashboard (`/`)**: Net balance, monthly income vs. expense, savings rate, active debt, 6-month Area trend chart, spending Donut chart, and recent transactions.
  - **Transactions (`/transactions`)**: Full CRUD with search, type/category filters, and CSV export.
  - **Budgets & Goals (`/budgets-goals`)**: Monthly category budgets with live progress bars (warning at 80%, alert at 100%) and savings goals with quick **+ Add Funds**.
  - **Debts & Loans (`/debts`)**: Manage loans/credit cards with principal, APR, EMI, and remaining tenure.
- **What-If Studio (`/what-if`) — 100% Isolated Simulation Lab**
  - Every simulator supports **Personalized Mode** (read-only Firestore prefill) vs. **Manual Mode**, interactive sliders, Recharts visualizations, **Save Scenario**, and the slide-over **AI Explain** panel.
  - 7 simulators:
    1. Savings & SIP (`/what-if/savings`)
    2. Loan & EMI (`/what-if/loan`)
    3. Credit Health (`/what-if/credit-health`) — *Educational only; no bureau score predictions*
    4. Monthly Budget What-If (`/what-if/budget`)
    5. Emergency Fund & Income Loss (`/what-if/emergency`)
    6. Debt Payoff Strategy (`/what-if/debt-payoff`) — Snowball vs. Avalanche
    7. Life Event Simulator (`/what-if/life-events`)
- **Scenario Comparison Centre (`/what-if/compare`)**: Compare 2–4 saved scenarios side-by-side with a Recharts bar chart.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your Firebase Web App credentials:
   ```bash
   cp .env.example .env
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```

## Recommended Firestore Security Rules

Paste these rules into **Firebase Console → Firestore Database → Rules** so every authenticated user can only read/write their own `users/{uid}/**` documents:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Firebase Authentication Setup

In **Firebase Console → Authentication → Sign-in method**, enable:
- **Email/Password**
- **Google** (add your Netlify production domain under *Settings → Authorized domains*)

## Deploy to Netlify

This repo includes both `netlify.toml` and `public/_redirects` for SPA routing.

1. Push the repository to GitHub/GitLab.
2. In **Netlify → Add new site → Import an existing project**, select the repo.
3. Build settings are auto-detected from `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Add your `VITE_FIREBASE_*` environment variables under **Site configuration → Environment variables**.
5. Deploy!
