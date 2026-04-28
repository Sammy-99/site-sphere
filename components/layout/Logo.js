import { cn } from "@/lib/utils";

export function Logo({ className = "", showWordmark = true }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span
        aria-hidden="true"
        className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-soft"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 21h18" />
          <path d="M5 21V8l7-4 7 4v13" />
          <path d="M9 21v-6h6v6" />
        </svg>
      </span>
      {showWordmark && (
        <div className="leading-none">
          <p className="text-base font-semibold text-ink">BuildBoard</p>
          <p className="mt-0.5 text-[11px] uppercase tracking-wide text-ink-faint">
            Construction OS
          </p>
        </div>
      )}
    </div>
  );
}

export default Logo;
