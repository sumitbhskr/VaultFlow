/**
 * ──────────────────────────────────────────
 *  APP  —  App.jsx
 *  Root: Providers + React Router v6
 * ──────────────────────────────────────────
 */
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/layout/Layout";
import { LoginPage, RegisterPage } from "./pages/AuthPages";
import DashboardPage from "./pages/DashboardPage";
import AccountsPage from "./pages/AccountsPage";
import TransactionsPage from "./pages/TransactionsPage";

/* ── Protected Route wrapper ── */
function ProtectedRoute({ children }) {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? children : <Navigate to="/login" replace />;
}

/* ── Public Route (redirect if logged in) ── */
function PublicRoute({ children }) {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? <Navigate to="/dashboard" replace /> : children;
}

/* ── Root redirect ── */
function RootRedirect() {
  const { isLoggedIn } = useAuth();
  return <Navigate to={isLoggedIn ? "/dashboard" : "/login"} replace />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <RegisterPage />
          </PublicRoute>
        }
      />

      {/* Protected — nested under Layout */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<RootRedirect />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="accounts" element={<AccountsPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />

        {/* Global Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: "#111820",
              color: "#EEF2F7",
              border: "1px solid rgba(255,255,255,0.11)",
              borderRadius: 12,
              fontFamily: "DM Sans, sans-serif",
              fontSize: 13,
              boxShadow: "0 10px 40px rgba(0,0,0,0.6)",
            },
            success: {
              iconTheme: { primary: "#34D399", secondary: "#111820" },
              style: { borderLeft: "3px solid #34D399" },
            },
            error: {
              iconTheme: { primary: "#F87171", secondary: "#111820" },
              style: { borderLeft: "3px solid #F87171" },
            },
            loading: {
              iconTheme: { primary: "#C8A84B", secondary: "#111820" },
              style: { borderLeft: "3px solid #C8A84B" },
            },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
