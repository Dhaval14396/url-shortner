"use client";

import { useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  BarChart2,
  Calendar,
  Check,
  Copy,
  Globe,
  Link2,
  MousePointerClick,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { TruncatedTooltip } from "@/components/common/truncated-tooltip";
import { DeleteConfirmationDialog } from "@/components/links/delete-confirmation-dialog";
import { ShortUrl } from "@/components/links/short-url";
import { QrCodeModal } from "@/components/qr/qr-code-modal";

import { deleteLinkById } from "@/lib/actions";
import { capitalizeTitle, formatSlug, formatCompactNumber, getAppHost } from "@/lib/utils";

const LinkListing = ({ links }) => {
  const [copiedSlug, setCopiedSlug] = useState(null);
  const router = useRouter();
  const host = getAppHost();

  const handleDelete = async (id) => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      toast.error("You're offline. Check your connection and try again.");
      return { error: { code: "NETWORK", message: "You're offline." } };
    }
    const { error } = await deleteLinkById(id);
    if (error) {
      if (error.code === "UNAUTHENTICATED") {
        toast.error("Session expired", { description: "Please log in again." });
        router.push("/login?redirectTo=/dashboard&expired=true");
        return { error };
      }
      toast.error("Failed to delete link.", {
        description: error.message || "Could not delete link.",
      });
      return { error };
    }
    toast.success("Link deleted!");
    return { error: null };
  };

  const onCopy = async (slug) => {
    try {
      const fullUrl = `${window.location.origin}/${formatSlug(slug)}`;
      await navigator.clipboard.writeText(fullUrl);
      setCopiedSlug(slug);
      toast.success("Copied to clipboard!", {
        description: fullUrl,
      });
      setTimeout(() => {
        setCopiedSlug((current) => (current === slug ? null : current));
      }, 1500);
    } catch {
      toast.error("Failed to copy link.");
    }
  };

  return (
    <TooltipProvider>
      <div className="space-y-4">
        {links.map((link) => {
          const isCopied = copiedSlug === link.slug;
          const cleanSlug = formatSlug(link.slug);
          const cleanTitle = capitalizeTitle(link.title) || "Untitled Link";
          const formattedDate = new Date(link.created_at).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
          });
          const clickCount = link.clicks ?? 0;
          const clickLabel = `${formatCompactNumber(clickCount)} ${clickCount === 1 ? "click" : "clicks"}`;

          return (
            <div
              key={link.id}
              className="rounded-2xl bg-white border-2 border-swan p-5 sm:p-6 shadow-duo-card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6"
            >
              {/* Left Content (4 Rows with 4px scale spacing) */}
              <div className="space-y-3 min-w-0 flex-1">
                {/* Row 1: Title (link to details with clear cue, blue underline on hover, focus ring) */}
                <div className="min-w-0 max-w-full">
                  <TruncatedTooltip text={cleanTitle}>
                    <Link
                      href={`/dashboard/link/${cleanSlug}`}
                      className="cursor-pointer text-lg sm:text-xl font-black text-eel hover:text-duo-blue hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue rounded-lg truncate max-w-full block"
                      aria-label={cleanTitle}
                    >
                      {cleanTitle}
                    </Link>
                  </TruncatedTooltip>
                </div>

                {/* Row 2: Short URL placeholder with identifying icon (same text-sm font size, non-clickable) */}
                <div className="flex items-center gap-2 text-sm font-semibold min-w-0 max-w-full">
                  <Link2 className="size-4 shrink-0 text-duo-blue" aria-hidden="true" />
                  <TruncatedTooltip text={`${host || "short.link"}/${cleanSlug}`}>
                    <ShortUrl host={host} slug={cleanSlug} />
                  </TruncatedTooltip>
                </div>

                {/* Row 3: Destination URL placeholder with identifying icon (same text-sm font size, non-clickable) */}
                <div className="flex items-center gap-2 text-sm font-semibold min-w-0 max-w-full text-wolf">
                  <Globe className="size-4 shrink-0 text-duo-green" aria-hidden="true" />
                  <TruncatedTooltip text={link.original_link}>
                    <span className="truncate max-w-full block">{link.original_link}</span>
                  </TruncatedTooltip>
                </div>

                {/* Row 4: Date, click count chip and "View Analytics" button (identical height and radius) */}
                <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-bold text-wolf pt-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-wolf shrink-0">
                    <Calendar className="size-4 text-duo-orange shrink-0" strokeWidth={2.5} aria-hidden="true" />
                    {formattedDate}
                  </span>

                  {/* Click Count Chip */}
                  <span
                    className={`h-8 px-3 rounded-xl border-2 inline-flex items-center justify-center gap-1.5 font-bold tabular-nums text-xs shrink-0 select-none ${
                      clickCount === 0
                        ? "bg-polar border-swan text-wolf shadow-duo-secondary-sm"
                        : "bg-duo-tint-warning-bg border-duo-tint-warning-border text-duo-orange-dark shadow-duo-orange-sm"
                    }`}
                  >
                    <MousePointerClick className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                    <span>{clickLabel}</span>
                  </span>

                  {/* View Analytics Button */}
                  <Link
                    href={`/dashboard/link/${cleanSlug}`}
                    aria-label={`View analytics for ${cleanTitle}`}
                    className="h-8 px-3 rounded-xl border-2 inline-flex items-center justify-center gap-1.5 font-bold text-xs text-duo-blue-dark bg-duo-tint-info-bg border-duo-tint-info-border hover:bg-duo-tint-info-border/30 hover:border-duo-blue shadow-duo-info active:translate-y-[2px] active:shadow-none transition-all shrink-0"
                  >
                    <BarChart2 className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                    <span>View Analytics</span>
                  </Link>
                </div>
              </div>

              {/* Right Actions (Copy, QR, Delete vertically centered, 44px tap targets on mobile) */}
              <div className="flex items-center gap-2 sm:gap-3 shrink-0 self-end sm:self-center pt-2 sm:pt-0 w-full sm:w-auto justify-end">
                {/* Copy Button */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={isCopied ? "default" : "secondary"}
                      size="icon"
                      className={`size-11 min-h-[44px] min-w-[44px] rounded-2xl cursor-pointer ${
                        isCopied
                          ? "bg-duo-green text-white border-duo-green"
                          : "text-duo-blue hover:border-duo-blue"
                      }`}
                      aria-label="Copy link"
                      onClick={() => onCopy(link.slug)}
                    >
                      {isCopied ? (
                        <Check className="size-5 animate-bounce" strokeWidth={2.5} aria-hidden="true" />
                      ) : (
                        <Copy className="size-5" strokeWidth={2.5} aria-hidden="true" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Copy link</TooltipContent>
                </Tooltip>

                {/* QR Code Dialog Trigger */}
                <QrCodeModal slug={cleanSlug} title={cleanTitle} />

                {/* Delete Dialog */}
                <DeleteConfirmationDialog
                  linkId={link.id}
                  onConfirm={handleDelete}
                />
              </div>
            </div>
          );
        })}
      </div>
    </TooltipProvider>
  );
};

export default LinkListing;
