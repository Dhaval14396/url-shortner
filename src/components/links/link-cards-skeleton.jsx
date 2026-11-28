import { Skeleton } from "@/components/ui/skeleton";

// Skeletons matching the 4-row link card layout
export function LinkCardsSkeleton({ count = 1 }) {
  const safeCount = Math.max(1, count);

  return (
    <div className="space-y-4">
      {Array.from({ length: safeCount }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl bg-white border-2 border-swan p-5 sm:p-6 shadow-duo-card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6"
        >
          {/* Left Content (4 Rows) */}
          <div className="space-y-3 min-w-0 flex-1">
            {/* Row 1: Title */}
            <Skeleton className="h-6 w-56 sm:w-72 rounded-lg" />
            {/* Row 2: Short URL */}
            <div className="flex items-center gap-2">
              <Skeleton className="size-4 rounded shrink-0" />
              <Skeleton className="h-4 w-36 rounded-md" />
            </div>
            {/* Row 3: Destination URL */}
            <div className="flex items-center gap-2">
              <Skeleton className="size-4 rounded shrink-0" />
              <Skeleton className="h-4 w-64 sm:w-96 max-w-full rounded-md" />
            </div>
            {/* Row 4: Date, Chip, Button */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
              <Skeleton className="h-4 w-20 rounded-md" />
              <Skeleton className="h-8 w-20 rounded-xl" />
              <Skeleton className="h-8 w-28 rounded-xl" />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 self-end sm:self-center pt-2 sm:pt-0 w-full sm:w-auto justify-end">
            <Skeleton className="size-11 rounded-2xl" />
            <Skeleton className="size-11 rounded-2xl" />
            <Skeleton className="size-11 rounded-2xl" />
          </div>
        </div>
      ))}
    </div>
  );
}
