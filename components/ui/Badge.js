import { cn } from "@/lib/utils";

const tones = {
  neutral: "bg-surface-subtle text-ink-soft border border-line",
  brand: "bg-brand-50 text-brand-700 border border-brand-100",
  success: "bg-accent-50 text-accent-700 border border-accent-100",
  warn: "bg-warn-50 text-warn-600 border border-warn-100",
  danger: "bg-danger-50 text-danger-600 border border-danger-100",
  ghost: "bg-transparent text-ink-mute border border-line",
};

export function Badge({ tone = "neutral", className = "", icon: Icon, children }) {
  return (
    <span className={cn("chip", tones[tone] || tones.neutral, className)}>
      {Icon ? <Icon className="h-3 w-3" /> : null}
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const map = {
    Active: "success",
    Planning: "brand",
    "On Hold": "warn",
    Completed: "neutral",
    "In Use": "success",
    Idle: "neutral",
    Maintenance: "warn",
    "Out of Order": "danger",
    "In Progress": "brand",
    "Awaiting Parts": "warn",
    Scheduled: "neutral",
    "On Leave": "warn",
  };
  return <Badge tone={map[status] || "neutral"}>{status}</Badge>;
}

export default Badge;
