"use client";

import { cn } from "@/lib/utils";

export function Tabs({ value, onChange, items, className = "" }) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex items-center gap-1 rounded-xl border border-line bg-surface p-1 shadow-soft",
        className
      )}
    >
      {items.map((it) => {
        const active = value === it.value;
        return (
          <button
            key={it.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(it.value)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition",
              active
                ? "bg-brand-50 text-brand-700"
                : "text-ink-soft hover:bg-surface-subtle"
            )}
          >
            {it.icon ? <it.icon className="h-4 w-4" /> : null}
            <span>{it.label}</span>
            {it.count != null ? (
              <span
                className={cn(
                  "ml-1 rounded-full px-1.5 py-px text-[11px]",
                  active ? "bg-brand-100 text-brand-700" : "bg-surface-subtle text-ink-mute"
                )}
              >
                {it.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
