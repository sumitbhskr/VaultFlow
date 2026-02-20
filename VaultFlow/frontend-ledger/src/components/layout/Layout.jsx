/**
 * ──────────────────────────────────────────
 *  LAYOUT  —  components/layout/Layout.jsx
 *  Sidebar + Topbar + Page wrapper
 * ──────────────────────────────────────────
 */
import { useState } from "react";
import { NavLink, useLocation, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  Plus,
  LogOut,
  RefreshCw,
  Menu,
  X,
  Send,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import TransferModal from "../transactions/TransferModal";
import { cx } from "../../utils";

const NAV_ITEMS = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/accounts", icon: Wallet, label: "Accounts" },
  { to: "/transactions", icon: ArrowLeftRight, label: "Transactions" },
];

export default function Layout({ onRefresh }) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const location = useLocation();

  const pageMap = {
    "/dashboard": { title: "Dashboard", subtitle: "Your financial overview" },
    "/accounts": { title: "Accounts", subtitle: "Manage your ledger accounts" },
    "/transactions": {
      title: "Transactions",
      subtitle: "Full transaction history",
    },
  };
  const { title, subtitle } = pageMap[location.pathname] || {
    title: "",
    subtitle: "",
  };

  return (
    <>
      <div className="app-wrapper">
        {/* ── Sidebar backdrop on mobile ── */}
        {sidebarOpen && (
          <div
            className="sidebar-backdrop"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* ════════════ SIDEBAR ════════════ */}
        <aside className={cx("sidebar", sidebarOpen && "sidebar--open")}>
          {/* Logo */}
          <div className="sidebar-logo">
            <div className="logo-mark">
              <div className="logo-icon">🏦</div>
              <div>
                <div className="logo-name">LEDGER</div>
                <div className="logo-tagline">BACKEND SYSTEM</div>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="sidebar-nav">
            <p className="nav-section-label">Overview</p>
            {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cx("nav-item", isActive && "nav-item--active")
                }
                onClick={() => setSidebarOpen(false)}
              >
                <span className="nav-icon">
                  <Icon size={16} />
                </span>
                {label}
              </NavLink>
            ))}

            <p className="nav-section-label" style={{ marginTop: 16 }}>
              Actions
            </p>
            <button
              className="nav-item"
              onClick={() => {
                setTransferOpen(true);
                setSidebarOpen(false);
              }}
            >
              <span className="nav-icon">
                <Send size={16} />
              </span>
              New Transfer
            </button>
          </nav>

          {/* User footer */}
          <div className="sidebar-footer">
            <div className="user-card">
              <div className="user-avatar">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="user-info">
                <div className="user-name">{user?.name}</div>
                <div className="user-role">Account Holder</div>
              </div>
              <button className="logout-btn" onClick={logout} title="Logout">
                <LogOut size={14} />
              </button>
            </div>
          </div>
        </aside>

        {/* ════════════ MAIN ════════════ */}
        <div className="main-content">
          {/* Topbar */}
          <header className="topbar">
            <button
              className="topbar-menu-btn"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={18} />
            </button>
            <div className="topbar-title">
              <h1 className="topbar-heading">{title}</h1>
              <p className="topbar-sub">{subtitle}</p>
            </div>
            <div className="topbar-actions">
              <button className="btn-icon" onClick={onRefresh} title="Refresh">
                <RefreshCw size={14} />
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => setTransferOpen(true)}
              >
                <Plus size={14} /> Transfer
              </button>
            </div>
          </header>

          {/* Page content */}
          <main className="page-wrapper">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Transfer Modal — accessible from anywhere */}
      <TransferModal
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
      />
    </>
  );
}
