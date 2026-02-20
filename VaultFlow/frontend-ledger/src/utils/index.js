/**
 * ──────────────────────────────────────────
 *  UTILS  —  utils/index.js
 *  Formatters, helpers, generators
 * ──────────────────────────────────────────
 */

/* ── Currency Formatter ── */
export const formatCurrency = (amount = 0, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);

/* ── Date / Time ── */
export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

export const formatDateTime = (iso) => `${formatDate(iso)}, ${formatTime(iso)}`;

export const timeAgo = (iso) => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};

/* ── Short ID ── */
export const shortId = (id = "", len = 8) =>
  `...${id.slice(-len).toUpperCase()}`;

/* ── Masked Account Number ── */
export const maskedAccount = (id = "") =>
  `●●●● ●●●● ●●●● ${id.slice(-4).toUpperCase()}`;

/* ── UUID v4 for idempotency keys ── */
export const generateUUID = () =>
  "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });

/* ── Password Strength ── */
export const getPasswordStrength = (pwd = "") => {
  let score = 0;
  if (pwd.length >= 6) score += 1;
  if (pwd.length >= 10) score += 1;
  if (/[A-Z]/.test(pwd)) score += 1;
  if (/[0-9]/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

  const levels = ["", "Weak", "Fair", "Good", "Strong", "Very Strong"];
  const colors = ["", "#f87171", "#fbbf24", "#fbbf24", "#34d399", "#34d399"];
  return { score, label: levels[score] || "", color: colors[score] || "" };
};

/* ── Class Merge ── */
export const cx = (...classes) => classes.filter(Boolean).join(" ");

/* ── Copy to Clipboard ── */
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
};

/* ── Status config map ── */
export const statusConfig = {
  COMPLETED: {
    label: "Completed",
    color: "var(--green)",
    bg: "var(--green-dim)",
    dot: true,
  },
  PENDING: {
    label: "Pending",
    color: "var(--amber)",
    bg: "var(--amber-dim)",
    pulse: true,
  },
  FAILED: {
    label: "Failed",
    color: "var(--red)",
    bg: "var(--red-dim)",
    dot: true,
  },
  REVERSED: {
    label: "Reversed",
    color: "var(--red)",
    bg: "var(--red-dim)",
    dot: true,
  },
  ACTIVE: {
    label: "Active",
    color: "var(--green)",
    bg: "var(--green-dim)",
    dot: true,
  },
  FROZEN: {
    label: "Frozen",
    color: "#63B3ED",
    bg: "rgba(99,179,237,.1)",
    dot: true,
  },
  CLOSED: {
    label: "Closed",
    color: "var(--red)",
    bg: "var(--red-dim)",
    dot: true,
  },
};
