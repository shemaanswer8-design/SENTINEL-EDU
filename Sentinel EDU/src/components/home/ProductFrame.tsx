import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Restrained "device" presentation for embedded real product UI — a hairline frame, not literal browser chrome. */
export function ProductFrame({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("glass-strong overflow-hidden rounded-2xl", className)}>
      <div className="flex items-center gap-3 border-b border-border px-4 py-2.5">
        <span className="flex gap-1.5">
          <span className="size-2 rounded-full bg-muted-foreground/30" />
          <span className="size-2 rounded-full bg-muted-foreground/30" />
          <span className="size-2 rounded-full bg-muted-foreground/30" />
        </span>
        <span className="font-display text-[0.68rem] tracking-[0.18em] text-muted-foreground uppercase">
          {label}
        </span>
      </div>
      <div className="bg-background/40 p-4 sm:p-6">{children}</div>
    </div>
  );
}
