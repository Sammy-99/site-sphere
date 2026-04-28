"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef(function Input(
  { className = "", label, error, hint, id, ...props },
  ref
) {
  const inputId = id || `inp_${Math.random().toString(36).slice(2, 8)}`;
  return (
    <div className="flex flex-col">
      {label && (
        <label htmlFor={inputId} className="label-base">
          {label}
        </label>
      )}
      <input
        id={inputId}
        ref={ref}
        className={cn(
          "input-base",
          error && "border-danger-400 focus:border-danger-500 focus:ring-danger-100",
          className
        )}
        {...props}
      />
      {error ? (
        <p className="mt-1 text-xs text-danger-600">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-ink-mute">{hint}</p>
      ) : null}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea(
  { className = "", label, error, hint, id, rows = 3, ...props },
  ref
) {
  const inputId = id || `ta_${Math.random().toString(36).slice(2, 8)}`;
  return (
    <div className="flex flex-col">
      {label && (
        <label htmlFor={inputId} className="label-base">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        ref={ref}
        rows={rows}
        className={cn(
          "input-base resize-y min-h-[88px]",
          error && "border-danger-400 focus:border-danger-500 focus:ring-danger-100",
          className
        )}
        {...props}
      />
      {error ? (
        <p className="mt-1 text-xs text-danger-600">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-ink-mute">{hint}</p>
      ) : null}
    </div>
  );
});

export default Input;
