import { Suspense } from "react";

import { redirect } from "next/navigation";

import { Link2, MousePointerClick, Sparkles } from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import CreateLinkModal from "@/components/links/create-link-modal";
import { LinkCardsSkeleton } from "@/components/links/link-cards-skeleton";
import SearchInput from "@/components/links/search-input";

import { getUserLinks, getUserStats } from "@/lib/data/links";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Dashboard",
  description: "Manage your shortened links, view click stats, and generate QR codes.",
  robots: { index: false, follow: false },
};

// Async data fetcher for the links list section
async function LinksListFetcher() {
  const { data, error } = await getUserLinks();

  if (error) {
    if (error.code === "UNAUTHENTICATED") {
      redirect("/login?redirectTo=/dashboard&expired=true");
    }

    return (
      <div className="rounded-2xl border-2 border-duo-red bg-duo-tint-error-bg p-4 text-center">
        <p className="text-sm font-bold text-duo-red-dark">{error.message}</p>
      </div>
    );
  }

  return <SearchInput links={data?.links || []} />;
}

const DashboardPage = async () => {
  // Reuses count from the user stats query first
  const { data: stats, error } = await getUserStats();

  if (error) {
    if (error.code === "UNAUTHENTICATED") {
      redirect("/login?redirectTo=/dashboard&expired=true");
    }

    return (
      <div className="flex flex-col min-h-[60vh] items-center justify-center px-4 py-8">
        <div className="rounded-3xl border-2 border-duo-red bg-duo-tint-error-bg p-6 sm:p-8 max-w-md w-full text-center space-y-3">
          <p className="text-xl font-black text-duo-red-dark">Failed to load links</p>
          <p className="text-sm font-semibold text-duo-red-dark">{error.message}</p>
        </div>
      </div>
    );
  }

  const totalLinks = stats?.totalLinks || 0;
  const totalClicks = stats?.totalClicks || 0;

  return (
    <div className="flex flex-col flex-1">
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Top Header & Stat Tiles Row */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-6 sm:pb-8 border-b-2 border-swan">
          <div className="space-y-1.5">
            <span className="text-xs font-black uppercase tracking-widest text-duo-blue bg-duo-tint-info-bg border-2 border-duo-tint-info-border px-3 py-1 rounded-full inline-block">
              Your Workspace
            </span>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-eel">
              My Links
            </h1>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:items-center gap-3 sm:gap-4 w-full md:w-auto">
            {/* Stat Tile: Links */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div
                    className="flex items-center gap-3 bg-white border-2 border-swan rounded-2xl p-3 sm:px-4 sm:py-3 shadow-[0_3px_0_#E5E5E5] cursor-default justify-start"
                    aria-label={`Total links: ${totalLinks}`}
                  >
                    <div className="size-11 rounded-xl bg-duo-tint-info-bg border-2 border-duo-tint-info-border flex items-center justify-center text-duo-blue shrink-0">
                      <Link2 className="size-5 stroke-[2.5]" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xl sm:text-2xl font-black text-eel leading-none block">
                        {totalLinks}
                      </span>
                      <span className="text-[12px] font-extrabold uppercase tracking-wider text-wolf">
                        {totalLinks === 1 ? "Link" : "Links"}
                      </span>
                    </div>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  Total short links you have created.
                </TooltipContent>
              </Tooltip>

              {/* Stat Tile: Clicks */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <div
                    className="flex items-center gap-3 bg-white border-2 border-swan rounded-2xl p-3 sm:px-4 sm:py-3 shadow-[0_3px_0_#E5E5E5] cursor-default justify-start"
                    aria-label={`Total clicks: ${totalClicks}`}
                  >
                    <div className="size-11 rounded-xl bg-duo-tint-warning-bg border-2 border-duo-tint-warning-border flex items-center justify-center text-duo-orange-dark shrink-0">
                      <MousePointerClick className="size-5 stroke-[2.5]" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xl sm:text-2xl font-black text-eel leading-none block">
                        {totalClicks}
                      </span>
                      <span className="text-[12px] font-extrabold uppercase tracking-wider text-wolf">
                        {totalClicks === 1 ? "Click" : "Clicks"}
                      </span>
                    </div>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  Total clicks recorded across all your links.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {totalLinks > 0 && (
              <div className="col-span-2 sm:col-span-1">
                <CreateLinkModal />
              </div>
            )}
          </div>
        </div>

        {/* Link List Section / 0 Links Direct Empty State */}
        {totalLinks === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 sm:py-16 px-4 sm:px-6 text-center rounded-3xl border-2 border-dashed border-swan bg-polar my-4 sm:my-8 space-y-4 sm:space-y-5">
            <div className="size-16 sm:size-20 rounded-3xl bg-white border-2 border-swan flex items-center justify-center text-duo-green shadow-[0_4px_0_#E5E5E5]">
              <Sparkles className="size-8 sm:size-10 stroke-[2.5]" />
            </div>

            <div className="space-y-1.5 max-w-md">
              <h2 className="text-xl sm:text-2xl font-black text-eel">
                No links yet. Create your first one.
              </h2>
              <p className="text-sm sm:text-base font-semibold text-wolf">
                Shorten long URLs, share them with confidence, and track every single click right here.
              </p>
            </div>

            <div className="pt-2">
              <CreateLinkModal />
            </div>
          </div>
        ) : (
          <Suspense fallback={<LinkCardsSkeleton count={Math.min(totalLinks, 10)} />}>
            <LinksListFetcher />
          </Suspense>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;
