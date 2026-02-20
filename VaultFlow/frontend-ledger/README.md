# 🏦 VaultFlow Frontend

> **Production-grade React frontend** for the VaultFlow Banking Ledger Service.
> Built with React 18, React Router v6, Axios, Recharts, and a custom Dark Premium design system.

(https://reactjs.org/)
(https://vitejs.dev/)
(https://reactrouter.com/)
(https://axios-http.com/)

---

## 📁 Folder Structure

```
vaultflow-frontend/
│
├── index.html                        # HTML entry point
├── vite.config.js                    # Vite config + API proxy → localhost:3000
├── package.json                      # All dependencies
├── .env                              # Environment variables (gitignored)
├── .env.example                      # Environment template
├── .gitignore                        # node_modules, .env, dist ignored
│
└── src/
    ├── main.jsx                      # ReactDOM.createRoot entry
    ├── App.jsx                       # Router + Providers + Protected Routes
    ├── index.css                     # Global design tokens + animations
    ├── components.css                # All component styles
    │
    ├── context/
    │   └── AuthContext.jsx           # Global auth state (login/register/logout)
    │
    ├── hooks/
    │   └── index.js                  # useAccounts + useTransactions hooks
    │
    ├── services/
    │   └── api.js                    # Axios instance + interceptors + API calls
    │
    ├── utils/
    │   └── index.js                  # Formatters, UUID generator, helpers
    │
    ├── components/
    │   ├── ui/
    │   │   └── index.jsx             # Button, Input, Card, Modal, Badge...
    │   ├── layout/
    │   │   └── Layout.jsx            # Sidebar + Topbar + Outlet
    │   └── transactions/
    │       └── TransferModal.jsx     # Transfer money modal
    │
    └── pages/
        ├── AuthPages.jsx             # LoginPage + RegisterPage
        ├── DashboardPage.jsx         # Overview + Charts + Recent activity
        ├── AccountsPage.jsx          # Account cards + Ledger detail view
        └── TransactionsPage.jsx      # Table + Filters + Detail modal
```

---

## ⚡ Quick Start

```bash
# Step 1 — Prerequisites check
node --version    # Need v18+
npm --version     # Need v9+

# Step 2 — Install all packages (one command)
cd frontend-ledger
npm install

# Step 3 — Start Backend FIRST (new terminal)
cd ../backend-ledger
node server.js
# ✓ Backend on http://localhost:3000

# Step 4 — Start Frontend
npm run dev
# ✓ Frontend on http://localhost:5173

# Step 5 — Open browser
# http://localhost:5173
```

---

## 🔗 Frontend ↔ Backend Connection

```
┌─────────────────────────────────────────────────────────────┐
│                    HOW THEY CONNECT                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   Browser (port 5173)                                       │
│        │                                                    │
│        │  fetch('/api/auth/login')                          │
│        ▼                                                    │
│   Vite Dev Server                                           │
│        │                                                    │
│        │  vite.config.js proxy:                             │
│        │  /api  ──────────────►  http://localhost:3000/api  │
│        ▼                                                    │
│   Express Backend (port 3000)                               │
│        │                                                    │
│        │  Returns JWT token                                 │
│        ▼                                                    │
│   Frontend stores token in localStorage                     │
│   Every future request → Authorization: Bearer <token>     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Vite Proxy Config** (`vite.config.js`):
```js
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:3000',
      changeOrigin: true,   // No CORS issues in dev ✓
    }
  }
}
```

---

## 🏗️ Architecture — Full Diagram

```
╔══════════════════════════════════════════════════════════════╗
║                   VAULTFLOW FRONTEND ARCHITECTURE            ║
╠══════════════════════════════════════════════════════════════╣
║                                                              ║
║  ┌─────────────────────────────────────────────────────┐    ║
║  │                   main.jsx                          │    ║
║  │         ReactDOM.createRoot(#root)                  │    ║
║  └──────────────────────┬──────────────────────────────┘    ║
║                         │                                    ║
║                         ▼                                    ║
║  ┌─────────────────────────────────────────────────────┐    ║
║  │                    App.jsx                          │    ║
║  │  ┌─────────────────────────────────────────────┐   │    ║
║  │  │           AuthProvider (Context)            │   │    ║
║  │  │  user, isLoggedIn, login, register, logout  │   │    ║
║  │  └──────────────────────┬──────────────────────┘   │    ║
║  │                         │                           │    ║
║  │  ┌──────────────────────▼──────────────────────┐   │    ║
║  │  │           BrowserRouter (v6)                │   │    ║
║  │  │                                             │   │    ║
║  │  │  /login     → PublicRoute  → LoginPage      │   │    ║
║  │  │  /register  → PublicRoute  → RegisterPage   │   │    ║
║  │  │  /*         → ProtectedRoute → Layout       │   │    ║
║  │  │                              │              │   │    ║
║  │  │                              ▼              │   │    ║
║  │  │                         <Outlet />          │   │    ║
║  │  │                   (renders child pages)     │   │    ║
║  │  └─────────────────────────────────────────────┘   │    ║
║  └─────────────────────────────────────────────────────┘    ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
```

---

## 🛣️ React Router v6 — Protected Routes

```
┌─────────────────────────────────────────────────────────────────┐
│                    ROUTING ARCHITECTURE                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   User visits URL                                               │
│          │                                                      │
│          ▼                                                      │
│   ┌──────────────────────────────────────────────────────┐     │
│   │                  Route Check                         │     │
│   └──────────┬───────────────────────────┬───────────────┘     │
│              │                           │                      │
│              ▼                           ▼                      │
│   ┌──────────────────┐       ┌──────────────────────────┐      │
│   │   PUBLIC ROUTE   │       │    PROTECTED ROUTE       │      │
│   │  /login          │       │  /dashboard              │      │
│   │  /register       │       │  /accounts               │      │
│   │                  │       │  /transactions            │      │
│   │  isLoggedIn?     │       │                          │      │
│   │  YES → /dashboard│       │  isLoggedIn?             │      │
│   │  NO  → Show page │       │  NO  → /login            │      │
│   └──────────────────┘       │  YES → Show page         │      │
│                               └──────────────────────────┘      │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   ROUTE MAP:                                                    │
│                                                                 │
│   /                  ──► Redirect (login or dashboard)         │
│   /login             ──► LoginPage      [PUBLIC]               │
│   /register          ──► RegisterPage   [PUBLIC]               │
│   /dashboard         ──► DashboardPage  [PROTECTED]            │
│   /accounts          ──► AccountsPage   [PROTECTED]            │
│   /transactions      ──► TransactionsPage [PROTECTED]          │
│   /*                 ──► Redirect to /                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Code Pattern:**
```jsx
// ProtectedRoute — redirect if not logged in
function ProtectedRoute({ children }) {
  const { isLoggedIn } = useAuth()
  return isLoggedIn
    ? children
    : <Navigate to="/login" replace />
}

// PublicRoute — redirect if already logged in
function PublicRoute({ children }) {
  const { isLoggedIn } = useAuth()
  return isLoggedIn
    ? <Navigate to="/dashboard" replace />
    : children
}
```

---

## 🔄 Full Working Project Diagram

```
╔═════════════════════════════════════════════════════════════════════╗
║               VAULTFLOW — COMPLETE WORKING FLOW                     ║
╠═════════════════════════════════════════════════════════════════════╣
║                                                                     ║
║  ┌──────────┐     REGISTER/LOGIN      ┌──────────────────────┐     ║
║  │          │ ──────────────────────► │   AuthContext.jsx     │     ║
║  │  USER    │                         │                      │     ║
║  │ (Browser)│ ◄────────────────────── │  login()             │     ║
║  │          │   JWT Token + User      │  register()          │     ║
║  └────┬─────┘                         │  logout()            │     ║
║       │                               │  user, isLoggedIn    │     ║
║       │                               └──────────┬───────────┘     ║
║       │                                          │                  ║
║       │ navigate to /dashboard                   │ token saved      ║
║       ▼                                          ▼                  ║
║  ┌──────────────────────────────────────────────────────────────┐  ║
║  │                     DASHBOARD PAGE                           │  ║
║  │                                                              │  ║
║  │  useAccounts() hook          useTransactions() hook          │  ║
║  │       │                              │                       │  ║
║  │       ▼                              ▼                       │  ║
║  │  GET /api/accounts           sessionStorage cache            │  ║
║  │  GET /api/accounts/          (local txn history)             │  ║
║  │      balance/:id                     │                       │  ║
║  │       │                              │                       │  ║
║  │       ▼                              ▼                       │  ║
║  │  ┌──────────┐  ┌──────────┐  ┌───────────────┐              │  ║
║  │  │Stat Cards│  │AreaChart │  │Recent Txn List│              │  ║
║  │  └──────────┘  └──────────┘  └───────────────┘              │  ║
║  └──────────────────────────────────────────────────────────────┘  ║
║                                                                     ║
║  ┌──────────────────────────────────────────────────────────────┐  ║
║  │                  TRANSFER FLOW                               │  ║
║  │                                                              │  ║
║  │  User clicks "+ Transfer"                                    │  ║
║  │        │                                                     │  ║
║  │        ▼                                                     │  ║
║  │  TransferModal opens                                         │  ║
║  │        │                                                     │  ║
║  │        ▼                                                     │  ║
║  │  Client Validation                                           │  ║
║  │  ├── fromAccount selected? ──── NO → show error             │  ║
║  │  ├── toAccount 24 chars?  ──── NO → show error              │  ║
║  │  ├── amount > 0?          ──── NO → show error              │  ║
║  │  └── balance sufficient?  ──── NO → show error              │  ║
║  │        │ ALL PASS                                            │  ║
║  │        ▼                                                     │  ║
║  │  generateUUID() → idempotencyKey                             │  ║
║  │        │                                                     │  ║
║  │        ▼                                                     │  ║
║  │  POST /api/transactions                                      │  ║
║  │  { fromAccount, toAccount, amount, idempotencyKey }          │  ║
║  │        │                                                     │  ║
║  │        ├── SUCCESS → toast ✓ + refresh balance              │  ║
║  │        └── FAILED  → toast ✗ + retry with same UUID         │  ║
║  └──────────────────────────────────────────────────────────────┘  ║
║                                                                     ║
╚═════════════════════════════════════════════════════════════════════╝
```

---

## 🌊 User Journey — Login to Transfer

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER JOURNEY FLOW                            │
└─────────────────────────────────────────────────────────────────┘

  [1] Visit localhost:5173
         │
         ▼
  [2] Not logged in → Redirect to /login
         │
         ▼
  [3] Enter email + password → POST /api/auth/login
         │
         ├── FAIL → Toast error "Invalid credentials"
         │
         └── SUCCESS
                │
                ▼
  [4] JWT saved in localStorage
      User saved in localStorage
      Redirect to /dashboard
                │
                ▼
  [5] Dashboard loads
      ├── GET /api/accounts         (fetch all accounts)
      ├── GET /api/accounts/balance (fetch balance each)
      └── sessionStorage            (load txn history)
                │
                ▼
  [6] User clicks "+ Transfer"
      TransferModal opens
                │
                ▼
  [7] Select From Account
      Enter To Account ID (24 chars)
      Enter Amount
      [Balance Preview updates live]
                │
                ▼
  [8] Click "Confirm Transfer"
      UUID idempotencyKey generated
      POST /api/transactions
                │
                ├── SUCCESS → Modal closes
                │             Toast "₹X transferred!"
                │             Balance refreshed
                │
                └── FAIL    → Toast error
                              Retry with same UUID (idempotency)
                │
                ▼
  [9] View in Transactions page
      Filter by account / status
      Click row → Detail modal
      See double-entry ledger impact
                │
                ▼
  [10] Logout → POST /api/auth/logout
               Token blacklisted on backend
               localStorage cleared
               Redirect to /login
```

---

## 🧠 State Management — Context + Hooks

```
┌─────────────────────────────────────────────────────────────────┐
│                   STATE MANAGEMENT FLOW                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   AuthContext (Global)                                          │
│   ┌───────────────────────────────────────────────────────┐    │
│   │  State: { user, loading, isLoggedIn }                 │    │
│   │  Actions: login(), register(), logout()               │    │
│   │  Storage: localStorage (token + user)                 │    │
│   │  Scope: Entire app via useAuth() hook                 │    │
│   └───────────────────────────────────────────────────────┘    │
│                                                                 │
│   useAccounts() (Local Hook)                                    │
│   ┌───────────────────────────────────────────────────────┐    │
│   │  State: { accounts, loading }                         │    │
│   │  Actions: fetchAccounts(), createAccount(),           │    │
│   │           refreshBalance()                            │    │
│   │  Derived: totalBalance, activeAccounts                │    │
│   │  API: GET /api/accounts + /api/accounts/balance/:id   │    │
│   └───────────────────────────────────────────────────────┘    │
│                                                                 │
│   useTransactions() (Local Hook)                               │
│   ┌───────────────────────────────────────────────────────┐    │
│   │  State: { transactions, submitting }                  │    │
│   │  Actions: loadTransactions(), createTransaction()     │    │
│   │  Storage: sessionStorage (txn cache)                  │    │
│   │  API: POST /api/transactions                          │    │
│   └───────────────────────────────────────────────────────┘    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔐 Axios Interceptors Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                   AXIOS INTERCEPTOR FLOW                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   Every API Request:                                            │
│                                                                 │
│   Component calls API                                           │
│          │                                                      │
│          ▼                                                      │
│   REQUEST INTERCEPTOR runs                                      │
│   ├── Read token from localStorage                              │
│   └── Add header: Authorization: Bearer <token>                │
│          │                                                      │
│          ▼                                                      │
│   Request sent to backend                                       │
│          │                                                      │
│          ▼                                                      │
│   RESPONSE INTERCEPTOR runs                                     │
│   ├── 200 OK  → return data to component ✓                     │
│   ├── 401     → clear localStorage                             │
│   │             redirect to /login (auto logout)               │
│   └── Other   → throw error to component                       │
│                 (component handles with try/catch)             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📱 Pages Overview

| Page | Route | Key Features |
|---|---|---|
| **Login** | `/login` | JWT login, demo fill button, password toggle |
| **Register** | `/register` | Form validation, password strength meter |
| **Dashboard** | `/dashboard` | 4 stat cards, area chart, recent transactions, accounts mini |
| **Accounts** | `/accounts` | Bank card UI with chip, balance display, ledger detail panel |
| **Transactions** | `/transactions` | Full table, account+status filters, double-entry detail modal |

---

## 🧩 React Best Practices Used

```
✅ Context API          → Global auth state, no prop drilling
✅ Custom Hooks         → useAccounts, useTransactions (logic separate from UI)
✅ Protected Routes     → ProtectedRoute + PublicRoute wrappers
✅ Axios Interceptors   → Auto token attach on every request
✅                         Auto 401 → logout handling
✅ Idempotency Keys     → UUID generated per transfer (no duplicate payments)
✅ Optimistic UI        → Local state update before API confirms
✅ Client Validation    → Check before hitting API (save server calls)
✅ useMemo              → Filtered transactions list (performance)
✅ useCallback          → Stable function refs in hooks (no re-renders)
✅ forwardRef           → Input, Select reusable components
✅ Composition          → Small, single-responsibility components
✅ Error Boundaries     → try/catch on all API calls
✅ Loading States       → Spinner on every async action
✅ Toast Notifications  → User feedback on every action
✅ Session Storage      → Transaction cache between page navigations
✅ Vite Proxy           → No CORS issues in development
```

---

## 🎨 Design System

```
┌─────────────────────────────────────────────────────────────────┐
│                    DESIGN SYSTEM                                │
├───────────────────────┬─────────────────────────────────────────┤
│  Theme                │  Dark Premium Banking / Noir Finance     │
├───────────────────────┼─────────────────────────────────────────┤
│  Display Font         │  Syne (headings, numbers, logo)         │
│  Data Font            │  DM Mono (amounts, IDs, codes)          │
│  Body Font            │  DM Sans (labels, descriptions)         │
├───────────────────────┼─────────────────────────────────────────┤
│  Background           │  #07090C (deep black)                   │
│  Card                 │  #0C1017                                │
│  Elevated             │  #111820                                │
├───────────────────────┼─────────────────────────────────────────┤
│  Gold Accent          │  #C8A84B (primary brand)                │
│  Credit (green)       │  #34D399 (incoming money)               │
│  Debit (red)          │  #F87171 (outgoing money)               │
├───────────────────────┼─────────────────────────────────────────┤
│  Animations           │  CSS keyframes + stagger delays         │
│  Effects              │  Noise grain overlay, gold glow         │
│  Transitions          │  cubic-bezier spring animations         │
└───────────────────────┴─────────────────────────────────────────┘
```

---

## 📦 All Packages

| Package | Version | Purpose |
|---|---|---|
| `react` | 18.x | UI library |
| `react-dom` | 18.x | DOM rendering |
| `react-router-dom` | 6.x | Client-side routing + protected routes |
| `axios` | 1.x | HTTP requests + request/response interceptors |
| `react-hot-toast` | 2.x | Beautiful toast notifications |
| `lucide-react` | Latest | Icon library |
| `recharts` | 2.x | Area chart on dashboard |
| `clsx` | 2.x | Conditional CSS class names |
| `vite` | 5.x | Lightning fast dev server + build tool |
| `@vitejs/plugin-react` | 4.x | React HMR + JSX transform |

---

## 🚀 Production Build & Deploy

```bash
# Build for production
npm run build
# Creates optimized /dist folder

# Preview production build locally
npm run preview

# Deploy options:
# 1. Vercel  → drag & drop /dist or connect GitHub
# 2. Netlify → drag & drop /dist
# 3. Any static host → upload /dist

# Set production env variable:
VITE_API_BASE_URL=https://your-backend.com/api
```

---

## 🔧 Environment Variables

```bash
# .env (gitignored — never commit this)
VITE_API_BASE_URL=http://localhost:3000/api
VITE_APP_NAME=VaultFlow

# .env.example (commit this — shows what vars are needed)
VITE_API_BASE_URL=your_backend_url_here
VITE_APP_NAME=VaultFlow
```

---

*Built with React 18 + Vite + Axios · VaultFlow — Secure transactions, seamless flow 🏦*
