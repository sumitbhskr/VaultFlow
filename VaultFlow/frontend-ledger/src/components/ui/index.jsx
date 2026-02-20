/**
 * ──────────────────────────────────────────
 *  UI COMPONENTS  —  components/ui/index.jsx
 *  Reusable primitive components
 * ──────────────────────────────────────────
 */
import { forwardRef, useState } from "react";
import { cx, statusConfig } from "../../utils";

/* ═══════════════════════════════════════════
   BUTTON
═══════════════════════════════════════════ */
export function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  className = "",
  ...props
}) {
  const base = `
    btn inline-flex items-center justify-center gap-2 font-semibold
    rounded-lg transition-all duration-200 select-none relative overflow-hidden
    disabled:opacity-40 disabled:cursor-not-allowed
  `;
  const variants = {
    primary: "btn-primary",
    secondary: "btn-secondary",
    ghost: "btn-ghost",
    danger: "btn-danger",
    gold: "btn-gold",
  };
  const sizes = { sm: "btn-sm", md: "btn-md", lg: "btn-lg" };

  return (
    <button
      className={cx(
        base,
        variants[variant],
        sizes[size],
        fullWidth && "btn-full",
        className,
      )}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Spinner size={14} />}
      {children}
    </button>
  );
}

/* ═══════════════════════════════════════════
   INPUT
═══════════════════════════════════════════ */
export const Input = forwardRef(function Input(
  { label, error, hint, prefix, suffix, className = "", ...props },
  ref,
) {
  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}
      <div style={{ position: "relative" }}>
        {prefix && (
          <span
            style={{
              position: "absolute",
              left: 12,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-3)",
              fontFamily: "DM Mono, monospace",
              fontSize: 13,
              pointerEvents: "none",
            }}
          >
            {prefix}
          </span>
        )}
        <input
          ref={ref}
          className={cx(
            "form-control",
            error && "form-control--error",
            className,
          )}
          style={prefix ? { paddingLeft: 28 } : undefined}
          {...props}
        />
        {suffix && (
          <span
            style={{
              position: "absolute",
              right: 12,
              top: "50%",
              transform: "translateY(-50%)",
            }}
          >
            {suffix}
          </span>
        )}
      </div>
      {error && <p className="form-error">{error}</p>}
      {hint && !error && <p className="form-hint">{hint}</p>}
    </div>
  );
});

/* ═══════════════════════════════════════════
   SELECT
═══════════════════════════════════════════ */
export const Select = forwardRef(function Select(
  { label, error, children, className = "", ...props },
  ref,
) {
  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}
      <select
        ref={ref}
        className={cx("form-control form-select", className)}
        {...props}
      >
        {children}
      </select>
      {error && <p className="form-error">{error}</p>}
    </div>
  );
});

/* ═══════════════════════════════════════════
   BADGE / STATUS
═══════════════════════════════════════════ */
export function Badge({ status, children }) {
  const cfg = statusConfig[status] || {
    label: status,
    color: "var(--text-2)",
    bg: "var(--bg-elevated)",
  };
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "3px 9px",
        borderRadius: 20,
        fontSize: 10.5,
        fontWeight: 600,
        fontFamily: "DM Mono, monospace",
        letterSpacing: 0.5,
        background: cfg.bg,
        color: cfg.color,
      }}
    >
      <span
        style={{
          width: 5,
          height: 5,
          borderRadius: "50%",
          background: cfg.color,
          flexShrink: 0,
          boxShadow: `0 0 5px ${cfg.color}`,
          animation: cfg.pulse ? "pulse 1.5s infinite" : "none",
        }}
      />
      {cfg.label || children}
    </span>
  );
}

/* ═══════════════════════════════════════════
   CARD
═══════════════════════════════════════════ */
export function Card({ children, className = "", style, onClick }) {
  return (
    <div className={cx("card", className)} style={style} onClick={onClick}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action }) {
  return (
    <div className="card-header">
      <div>
        <div className="card-title">{title}</div>
        {subtitle && <div className="card-subtitle">{subtitle}</div>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function CardBody({ children, className = "", style }) {
  return (
    <div className={cx("card-body", className)} style={style}>
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════════
   SPINNER
═══════════════════════════════════════════ */
export function Spinner({ size = 18, color = "currentColor" }) {
  return (
    <span
      style={{
        display: "inline-block",
        width: size,
        height: size,
        borderRadius: "50%",
        border: `2px solid rgba(255,255,255,0.15)`,
        borderTop: `2px solid ${color}`,
        animation: "spin 0.7s linear infinite",
        flexShrink: 0,
      }}
    />
  );
}

/* ═══════════════════════════════════════════
   MODAL
═══════════════════════════════════════════ */
export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 460,
}) {
  if (!open) return null;
  return (
    <div
      className={cx("modal-overlay", open && "show")}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal" style={{ maxWidth }}>
        <div className="modal-header">
          <div>
            <div className="modal-title">{title}</div>
            {subtitle && <div className="modal-subtitle">{subtitle}</div>}
          </div>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   EMPTY STATE
═══════════════════════════════════════════ */
export function EmptyState({ icon = "◈", title, description, action }) {
  return (
    <div className="empty-state">
      <div style={{ fontSize: 38, marginBottom: 14, opacity: 0.35 }}>
        {icon}
      </div>
      <div
        style={{
          fontFamily: "Syne, sans-serif",
          fontSize: 15,
          color: "var(--text-2)",
          marginBottom: 6,
        }}
      >
        {title}
      </div>
      <div style={{ fontSize: 12.5, color: "var(--text-3)" }}>
        {description}
      </div>
      {action && <div style={{ marginTop: 16 }}>{action}</div>}
    </div>
  );
}

/* ═══════════════════════════════════════════
   SKELETON ROW
═══════════════════════════════════════════ */
export function SkeletonRow({ rows = 4 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="ledger-row"
          style={{ animationDelay: `${i * 0.08}s` }}
        >
          <div
            className="skeleton"
            style={{ width: 38, height: 38, borderRadius: 8, flexShrink: 0 }}
          />
          <div style={{ flex: 1 }}>
            <div
              className="skeleton"
              style={{ height: 13, width: "55%", marginBottom: 7 }}
            />
            <div className="skeleton" style={{ height: 11, width: "35%" }} />
          </div>
          <div className="skeleton" style={{ height: 14, width: 80 }} />
        </div>
      ))}
    </>
  );
}

/* ═══════════════════════════════════════════
   STAT CARD
═══════════════════════════════════════════ */
export function StatCard({
  icon,
  label,
  value,
  trend,
  trendUp = true,
  accent = "gold",
  delay = 0,
}) {
  return (
    <div
      className={cx("stat-card", `stat-card--${accent}`)}
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="stat-header">
        <div className={cx("stat-icon", `stat-icon--${accent}`)}>{icon}</div>
        {trend !== undefined && (
          <span
            className={cx(
              "stat-trend",
              trendUp ? "stat-trend--up" : "stat-trend--down",
            )}
          >
            {trendUp ? "↑" : "↓"} {trend}
          </span>
        )}
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   COPY BADGE
═══════════════════════════════════════════ */
export function CopyBadge({ text, display }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <span
      onClick={handleCopy}
      style={{
        fontFamily: "DM Mono, monospace",
        fontSize: 11.5,
        color: copied ? "var(--green)" : "var(--text-2)",
        cursor: "pointer",
        transition: "color 0.2s",
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
      }}
      title="Click to copy"
    >
      {display || text}
      <span style={{ opacity: 0.5, fontSize: 11 }}>{copied ? "✓" : "⧉"}</span>
    </span>
  );
}
