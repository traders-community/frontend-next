import React from "react";
import { RiEyeLine } from "@remixicon/react";
import { cn } from "@/lib/utils";

const compactFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatCompactViews(count: number): string {
  const safe = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  return compactFormatter.format(safe);
}

interface ViewCountProps {
  count?: number;
  showLabel?: boolean;
  className?: string;
  iconClassName?: string;
}

export function ViewCount({
  count = 0,
  showLabel = false,
  className,
  iconClassName,
}: ViewCountProps) {
  const safe = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  const formatted = formatCompactViews(safe);
  const label = safe === 1 ? "view" : "views";

  return (
    <span
      title={`${safe.toLocaleString("en-US")} ${label}`}
      className={cn("inline-flex items-center gap-1 whitespace-nowrap tabular-nums", className)}
    >
      <RiEyeLine className={cn("w-3.5 h-3.5 shrink-0", iconClassName)} aria-hidden="true" />
      <span>
        {formatted}
        {showLabel ? ` ${label}` : ""}
      </span>
    </span>
  );
}

export default ViewCount;
