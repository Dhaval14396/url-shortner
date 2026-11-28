import nextDynamic from "next/dynamic";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

import { AnalyticsChartsSkeleton } from "@/components/analytics/analytics-charts-skeleton";
import LinkOverviewCard from "@/components/analytics/link-overview-card";

import { getLinkDetails } from "@/lib/data/links";

// Dynamic import for chart widgets with skeleton loading state
const AnalyticsCharts = nextDynamic(
  () => import("@/components/analytics/analytics-charts"),
  {
    loading: () => <AnalyticsChartsSkeleton />,
  }
);

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata({ params }) {
  const { linkId } = await params;
  return {
    title: `Link Analytics (/${(linkId || "").toLowerCase()})`,
    description: "Detailed click breakdown, locations, and device metrics.",
    robots: { index: false, follow: false },
  };
}

export default async function LinkDetailPage({ params }) {
  const { linkId } = await params;
  const { data: link, error } = await getLinkDetails(linkId);

  if (error?.code === "UNAUTHENTICATED") {
    redirect(`/login?redirectTo=${encodeURIComponent(`/dashboard/link/${linkId}`)}&expired=true`);
  }

  if (error || !link) {
    return (
      <div className="flex flex-col min-h-[60vh] items-center justify-center px-4 py-8">
        <div className="rounded-3xl border-2 border-duo-red bg-duo-tint-error-bg p-6 sm:p-8 max-w-md w-full text-center space-y-3">
          <p className="text-xl font-black text-duo-red-dark">Error loading link</p>
          <p className="text-sm font-semibold text-duo-red-dark">
            {error?.message || "Link not found or access denied."}
          </p>
          <div className="pt-2">
            <Button asChild variant="secondary" size="sm">
              <Link href="/dashboard">Back to Dashboard</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full space-y-6 sm:space-y-8">
      {/* Top Bar: Back Link */}
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-duo-blue hover:text-duo-blue-dark transition-colors px-3 py-2 rounded-xl hover:bg-duo-tint-info-bg min-h-[44px]"
        >
          <ArrowLeft className="size-4 stroke-[3]" />
          Back to Dashboard
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* Left Column: Link Meta Card */}
        <div className="lg:col-span-5 space-y-6">
          <LinkOverviewCard link={link} />
        </div>

        {/* Right Column: Analytics Charts */}
        <div className="lg:col-span-7 space-y-6">
          <AnalyticsCharts analytics={link.analytics} clicks={link.clicks} />
        </div>
      </div>
    </div>
  );
}
