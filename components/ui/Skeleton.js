import { cn } from "@/lib/utils";

export function Skeleton({ className = "" }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-line/70",
        className
      )}
    />
  );
}

export default Skeleton;
