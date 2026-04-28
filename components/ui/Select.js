"use client";

import { forwardRef } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export const Select = forwardRef(function Select(
  { className = "", label, error, hint, id, children, ...props },
  ref
) {
  const inputId = id || `sel_${Math.random().toString(36).slice(2, 8)}`;
  return (
    <div className="flex flex-col">
      {label && (
        <label htmlFor={inputId} className="label-base">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={inputId}
          ref={ref}
          className={cn(
            "input-base appearance-none pr-10",
            error &&
              "border-danger-400 focus:border-danger-500 focus:ring-danger-100",
            className
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
      </div>
      {error ? (
        <p className="mt-1 text-xs text-danger-600">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-ink-mute">{hint}</p>
      ) : null}
    </div>
  );
});

export default Select;
