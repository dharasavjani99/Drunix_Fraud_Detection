export const inr = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n ?? 0);

export const num = (n) => new Intl.NumberFormat("en-IN").format(n ?? 0);

// The backend stores naive UTC timestamps, so append "Z" before parsing.
const parse = (iso) => new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? iso : `${iso}Z`);

export const dateTime = (iso) =>
  iso ? parse(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "-";

export const shortDate = (iso) => parse(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });

export const RISK_STYLES = {
  LOW: { badge: "bg-emerald-50 text-emerald-700 ring-emerald-200", solid: "#10b981", ring: "text-emerald-500" },
  MEDIUM: { badge: "bg-amber-50 text-amber-700 ring-amber-200", solid: "#f59e0b", ring: "text-amber-500" },
  HIGH: { badge: "bg-orange-50 text-orange-700 ring-orange-200", solid: "#f97316", ring: "text-orange-500" },
  CRITICAL: { badge: "bg-red-50 text-red-700 ring-red-200", solid: "#dc2626", ring: "text-red-600" },
};

export const DECISION_STYLES = {
  ALLOW: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  REVIEW: "bg-amber-50 text-amber-700 ring-amber-200",
  BLOCK: "bg-red-50 text-red-700 ring-red-200",
};
