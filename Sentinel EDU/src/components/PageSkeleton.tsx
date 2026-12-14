import { Skeleton } from "@/components/ui/skeleton";

/**
 * Shown by the router while a route loader is pending (slow networks, cold server).
 * Mirrors the common page layout (title, metric cards, content panels) to avoid layout jump.
 * Announced to assistive technology via role="status".
 */
export function PageSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className="space-y-6 p-1">
      <span className="sr-only">Loading…</span>
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-72 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    </div>
  );
}
