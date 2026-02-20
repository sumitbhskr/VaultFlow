/**
 * ──────────────────────────────────────────
 *  LOGIN PAGE  —  pages/LoginPage.jsx
 * ──────────────────────────────────────────
 */
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Zap } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button, Input } from "../components/ui";

export function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [errors, setErrors] = useState({});

  function validate() {
    const e = {};
    if (!form.email) e.email = "Email is required";
    if (!form.password) e.password = "Password is required";
    setErrors(e);
    return !Object.keys(e).length;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    const result = await login(form);
    if (result.success) navigate("/dashboard");
  }

  function fillDemo() {
    setForm({ email: "demo@ledger.com", password: "demo123" });
  }

  return (
    <div className="auth-page">
      {/* ── Left Panel ── */}
      <div className="auth-left">
        <div className="auth-left-inner">
          <div className="logo-mark" style={{ marginBottom: 48 }}>
            <div className="logo-icon">🏦</div>
            <div>
              <div className="logo-name">LEDGER</div>
              <div className="logo-tagline">BACKEND SYSTEM</div>
            </div>
          </div>

          <h1 className="auth-tagline">
            Banking built on
            <br />
            <span className="auth-tagline-accent">trust &amp; precision</span>
          </h1>

          <p className="auth-description">
            A production-grade financial ledger with double-entry bookkeeping,
            ACID transactions, and real-time balance tracking.
          </p>

          <ul className="auth-feature-list">
            {[
              "Immutable double-entry ledger system",
              "ACID-compliant MongoDB transactions",
              "Idempotent payment processing",
              "Real-time balance derived from ledger",
              "JWT auth with token blacklisting",
            ].map((f) => (
              <li key={f}>
                <span className="feature-dot">✦</span> {f}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── Right Form Panel ── */}
      <div className="auth-right">
        <div className="auth-form-card animate-fadeUp">
          <h2 className="auth-form-title">Sign In</h2>
          <p className="auth-form-subtitle">Access your ledger dashboard</p>

          <form onSubmit={handleSubmit} noValidate>
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              error={errors.email}
              autoComplete="email"
            />

            <Input
              label="Password"
              type={showPwd ? "text" : "password"}
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              error={errors.password}
              autoComplete="current-password"
              suffix={
                <button
                  type="button"
                  className="pwd-toggle"
                  onClick={() => setShowPwd(!showPwd)}
                >
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              }
            />

            <Button
              variant="primary"
              fullWidth
              size="lg"
              loading={loading}
              style={{ marginTop: 4 }}
            >
              Sign In →
            </Button>
          </form>

          <div className="auth-divider">
            <span>or try demo</span>
          </div>

          <Button variant="secondary" fullWidth onClick={fillDemo}>
            <Zap size={14} /> Fill Demo Credentials
          </Button>

          <p className="auth-switch">
            Don&apos;t have an account? <Link to="/register">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * ──────────────────────────────────────────
 *  REGISTER PAGE  —  pages/RegisterPage.jsx
 * ──────────────────────────────────────────
 */
import { getPasswordStrength } from "../utils";

export function RegisterPage() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPwd, setShowPwdR] = useState(false);
  const [errors, setErrors] = useState({});

  const strength = getPasswordStrength(form.password);

  function validate() {
    const e = {};
    if (!form.name || form.name.trim().length < 2)
      e.name = "Name must be at least 2 characters";
    if (!form.email) e.email = "Email is required";
    if (!form.password || form.password.length < 6)
      e.password = "Password must be at least 6 characters";
    setErrors(e);
    return !Object.keys(e).length;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    const result = await register(form);
    if (result.success) navigate("/dashboard");
  }

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-inner">
          <div className="logo-mark" style={{ marginBottom: 48 }}>
            <div className="logo-icon">🏦</div>
            <div>
              <div className="logo-name">LEDGER</div>
              <div className="logo-tagline">BACKEND SYSTEM</div>
            </div>
          </div>
          <h1 className="auth-tagline">
            Open your
            <br />
            <span className="auth-tagline-accent">digital vault</span>
            <br />
            today
          </h1>
          <p className="auth-description">
            Create your account and start managing finances with
            enterprise-grade infrastructure.
          </p>
          <ul className="auth-feature-list">
            {[
              "Instant account creation",
              "Zero-knowledge password storage",
              "Email confirmation on all transactions",
              "Multi-account per user supported",
            ].map((f) => (
              <li key={f}>
                <span className="feature-dot">✦</span> {f}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-card animate-fadeUp">
          <h2 className="auth-form-title">Create Account</h2>
          <p className="auth-form-subtitle">Join the ledger platform</p>

          <form onSubmit={handleSubmit} noValidate>
            <Input
              label="Full Name"
              type="text"
              placeholder="John Doe"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={errors.name}
              autoComplete="name"
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              error={errors.email}
              autoComplete="email"
            />

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPwd ? "text" : "password"}
                  className={`form-control${errors.password ? " form-control--error" : ""}`}
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  autoComplete="new-password"
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  className="pwd-toggle"
                  onClick={() => setShowPwdR(!showPwd)}
                >
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && (
                <p className="form-error">{errors.password}</p>
              )}

              {/* Strength meter */}
              {form.password && (
                <div style={{ marginTop: 8 }}>
                  <div
                    style={{
                      height: 3,
                      borderRadius: 2,
                      background: "var(--bg-elevated)",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        borderRadius: 2,
                        width: `${(strength.score / 5) * 100}%`,
                        background: strength.color,
                        transition: "width 0.3s ease, background 0.3s ease",
                      }}
                    />
                  </div>
                  <p
                    style={{
                      fontSize: 10.5,
                      color: strength.color,
                      marginTop: 4,
                      fontFamily: "DM Mono, monospace",
                    }}
                  >
                    {strength.label}
                  </p>
                </div>
              )}
            </div>

            <Button
              variant="primary"
              fullWidth
              size="lg"
              loading={loading}
              style={{ marginTop: 4 }}
            >
              Create Account →
            </Button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
