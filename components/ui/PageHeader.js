import { cn } from "@/lib/utils";

export function PageHeader({ title, subtitle, actions, className = "" }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div>
        <h1 className="text-2xl font-semibold text-ink">{title}</h1>
        {subtitle && (
          <p className="mt-1 text-sm text-ink-mute">{subtitle}</p>
        )}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export default PageHeader;
