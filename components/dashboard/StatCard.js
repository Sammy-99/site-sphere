import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  delta,
  deltaTone = "auto",
  icon: Icon,
  iconTone = "brand",
}) {
  const tones = {
    brand: "bg-brand-50 text-brand-700",
    accent: "bg-accent-50 text-accent-700",
    warn: "bg-warn-50 text-warn-600",
    danger: "bg-danger-50 text-danger-600",
    neutral: "bg-surface-subtle text-ink-soft",
  };
  const isPositive = typeof delta === "number" && delta >= 0;
  const dTone =
    deltaTone === "auto" ? (isPositive ? "accent" : "danger") : deltaTone;
  const dToneClasses = {
    accent: "text-accent-700 bg-accent-50 border-accent-100",
    danger: "text-danger-600 bg-danger-50 border-danger-100",
    neutral: "text-ink-mute bg-surface-subtle border-line",
  };
  return (
    <div className="card card-pad">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-ink-mute">
            {label}
          </p>
          <p className="mt-2 text-2xl font-semibold text-ink">{value}</p>
          {hint ? (
            <p className="mt-1 text-xs text-ink-mute">{hint}</p>
          ) : null}
        </div>
        {Icon ? (
          <span
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
              tones[iconTone] || tones.brand
            )}
          >
            <Icon className="h-5 w-5" />
          </span>
        ) : null}
      </div>
      {typeof delta === "number" ? (
        <div
          className={cn(
            "mt-4 inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs font-medium",
            dToneClasses[dTone] || dToneClasses.neutral
          )}
        >
          {isPositive ? (
            <ArrowUpRight className="h-3 w-3" />
          ) : (
            <ArrowDownRight className="h-3 w-3" />
          )}
          {Math.abs(delta).toFixed(1)}%
        </div>
      ) : null}
    </div>
  );
}

export default StatCard;
