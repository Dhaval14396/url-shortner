import { Skeleton } from "@/components/ui/skeleton";

// Skeletons matching the location and device chart cards
export function AnalyticsChartsSkeleton() {
  return (
    <div className="space-y-6">
      {/* Location Bar Chart Card Skeleton */}
      <div className="bg-white rounded-3xl border-2 border-swan p-5 sm:p-6 shadow-duo-card space-y-5">
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-xl" />
          <div className="space-y-1">
            <Skeleton className="h-5 w-36 rounded-md" />
            <Skeleton className="h-3 w-48 rounded" />
          </div>
        </div>
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>

      {/* Device Pie Chart Card Skeleton */}
      <div className="bg-white rounded-3xl border-2 border-swan p-5 sm:p-6 shadow-duo-card space-y-5">
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-xl" />
          <div className="space-y-1">
            <Skeleton className="h-5 w-32 rounded-md" />
            <Skeleton className="h-3 w-44 rounded" />
          </div>
        </div>
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    </div>
  );
}
