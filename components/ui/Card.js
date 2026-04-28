import { cn } from "@/lib/utils";

export function Card({ className = "", children, ...props }) {
  return (
    <div className={cn("card", className)} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = "" }) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6",
        className
      )}
    >
      <div>
        {title && (
          <h3 className="text-base font-semibold text-ink">{title}</h3>
        )}
        {subtitle && (
          <p className="mt-1 text-xs text-ink-mute">{subtitle}</p>
        )}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function CardBody({ className = "", children }) {
  return <div className={cn("card-pad", className)}>{children}</div>;
}

export default Card;
