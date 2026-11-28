"use client";

import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardSkeleton() {
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 min-h-[80vh]">
      {/* Top Header Row Skeleton */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-6 sm:pb-8 border-b-2 border-swan">
        <div className="space-y-1.5">
          <Skeleton className="h-6 w-32 rounded-full" />
          <Skeleton className="h-10 w-48 rounded-2xl" />
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-3 sm:gap-4 w-full md:w-auto">
          <Skeleton className="h-[74px] w-full sm:w-[150px] rounded-2xl" />
          <Skeleton className="h-[74px] w-full sm:w-[150px] rounded-2xl" />
        </div>
      </div>

      {/* Search Input Skeleton */}
      <Skeleton className="h-12 w-full max-w-xl rounded-2xl" />
    </main>
  );
}
