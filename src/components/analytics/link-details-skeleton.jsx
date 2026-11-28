import { Skeleton } from "@/components/ui/skeleton";

import { AnalyticsChartsSkeleton } from "@/components/analytics/analytics-charts-skeleton";

export default function LinkDetailsSkeleton() {
  return (
    <div className="min-h-[85vh] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full space-y-6 sm:space-y-8">
      {/* Back button skeleton */}
      <Skeleton className="h-10 w-44 rounded-xl" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* Left Panel Skeleton (Mirrors LinkOverviewCard) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border-2 border-swan p-5 sm:p-6 shadow-duo-card space-y-6">
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-24 rounded-md" />
            <Skeleton className="h-8 w-48 rounded-xl" />
          </div>

          <div className="p-4 bg-polar rounded-2xl border-2 border-swan space-y-2">
            <Skeleton className="h-3 w-20 rounded" />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <Skeleton className="h-6 w-36 rounded-lg" />
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <Skeleton className="size-10 rounded-xl" />
                <Skeleton className="size-10 rounded-xl" />
                <Skeleton className="size-10 rounded-xl" />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <Skeleton className="h-3 w-32 rounded-md" />
            <Skeleton className="h-5 w-full rounded-lg" />
          </div>

          <div className="p-4 sm:p-5 bg-polar rounded-2xl border-2 border-swan flex items-center gap-4">
            <Skeleton className="size-12 sm:size-14 rounded-2xl shrink-0" />
            <div className="space-y-1.5 min-w-0">
              <Skeleton className="h-7 w-16 rounded-md" />
              <Skeleton className="h-3 w-28 rounded" />
            </div>
          </div>
        </div>

        {/* Right Panel Skeleton (Mirrors AnalyticsCharts) */}
        <div className="lg:col-span-7 space-y-6">
          <AnalyticsChartsSkeleton />
        </div>
      </div>
    </div>
  );
}
