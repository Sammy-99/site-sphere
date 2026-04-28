"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

const ToastContext = createContext(null);

const toneIcons = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};
const toneStyles = {
  success: "border-accent-200 bg-accent-50 text-accent-700",
  error: "border-danger-200 bg-danger-50 text-danger-600",
  info: "border-brand-200 bg-brand-50 text-brand-700",
};

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);

  const remove = useCallback((id) => {
    setItems((arr) => arr.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (msg, opts = {}) => {
      const id = Math.random().toString(36).slice(2, 9);
      const toast = {
        id,
        message: msg,
        tone: opts.tone || "info",
        duration: opts.duration ?? 3200,
      };
      setItems((arr) => [...arr, toast]);
      setTimeout(() => remove(id), toast.duration);
      return id;
    },
    [remove]
  );

  const api = {
    push,
    success: (m, o) => push(m, { ...o, tone: "success" }),
    error: (m, o) => push(m, { ...o, tone: "error" }),
    info: (m, o) => push(m, { ...o, tone: "info" }),
    remove,
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 sm:bottom-6"
      >
        {items.map((t) => {
          const Icon = toneIcons[t.tone] || Info;
          return (
            <div
              key={t.id}
              className={cn(
                "pointer-events-auto flex max-w-md items-start gap-3 rounded-2xl border px-4 py-3 shadow-card animate-fade-in",
                toneStyles[t.tone] || toneStyles.info
              )}
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="text-sm">{t.message}</p>
              <button
                onClick={() => remove(t.id)}
                className="ml-1 rounded p-1 hover:bg-black/5"
                aria-label="Dismiss"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
