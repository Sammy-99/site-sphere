import clsx from "clsx";
import { format, parseISO, isValid, differenceInCalendarDays } from "date-fns";

export function cn(...args) {
  return clsx(...args);
}

export function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now()
    .toString(36)
    .slice(-3)}`;
}

export function formatCurrency(amount, currency = "USD") {
  if (amount == null || isNaN(amount)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(value, opts = {}) {
  if (value == null || isNaN(value)) return "—";
  return new Intl.NumberFormat("en-US", opts).format(value);
}

export function formatDate(value, pattern = "MMM d, yyyy") {
  if (!value) return "—";
  const d = typeof value === "string" ? parseISO(value) : value;
  if (!isValid(d)) return "—";
  return format(d, pattern);
}

export function daysUntil(value) {
  if (!value) return null;
  const d = typeof value === "string" ? parseISO(value) : value;
  if (!isValid(d)) return null;
  return differenceInCalendarDays(d, new Date());
}

export function todayISO() {
  return format(new Date(), "yyyy-MM-dd");
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
