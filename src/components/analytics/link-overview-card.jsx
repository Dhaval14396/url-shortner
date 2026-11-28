"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { Copy, Check, MousePointerClick, ExternalLink } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { DeleteConfirmationDialog } from "@/components/links/delete-confirmation-dialog";
import { ShortUrl } from "@/components/links/short-url";
import { QrCodeModal } from "@/components/qr/qr-code-modal";

import { deleteLinkById } from "@/lib/actions";
import { capitalizeTitle, formatSlug, getAppHost } from "@/lib/utils";

export default function LinkOverviewCard({ link }) {
  const [copied, setCopied] = useState(false);
  const router = useRouter();
  const host = getAppHost();
  const { id, title, slug, original_link, clicks } = link;

  const cleanSlug = formatSlug(slug || id);
  const cleanTitle = capitalizeTitle(title) || "Untitled Link";

  const handleDelete = async (deleteId) => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      toast.error("You're offline. Check your connection and try again.");
      return { error: { code: "NETWORK", message: "You're offline." } };
    }
    const { error } = await deleteLinkById(deleteId);
    if (error) {
      if (error.code === "UNAUTHENTICATED") {
        toast.error("Session expired", { description: "Please log in again." });
        const currentPath = typeof window !== "undefined" ? window.location.pathname : "/dashboard";
        router.push(`/login?redirectTo=${encodeURIComponent(currentPath)}&expired=true`);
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

  const handleCopyLink = async () => {
    try {
      const fullUrl = `${window.location.origin}/${cleanSlug}`;
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      toast.success("Link copied to clipboard!", { description: fullUrl });
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Failed to copy link.");
    }
  };

  return (
    <TooltipProvider>
      <div className="bg-white rounded-3xl border-2 border-swan p-5 sm:p-6 shadow-duo-card space-y-6">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-wolf">
            Link Overview
          </span>
          <h1 className="text-2xl font-black text-eel tracking-tight mt-1 break-words">
            {cleanTitle}
          </h1>
        </div>

        {/* Shortened URL Row with Copy, QR, and Delete in cohesive action row */}
        <div className="p-4 bg-polar rounded-2xl border-2 border-swan space-y-2">
          <p className="text-[12px] font-extrabold uppercase tracking-wider text-wolf">
            Short URL
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-base sm:text-lg font-black text-duo-blue break-all">
              <ShortUrl host={host} slug={cleanSlug} />
            </span>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              {/* Copy Button */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={copied ? "default" : "secondary"}
                    size="icon"
                    className={`size-10 rounded-xl cursor-pointer ${
                      copied
                        ? "bg-duo-green text-white border-duo-green shadow-duo-green-sm"
                        : "text-duo-blue hover:border-duo-blue"
                    }`}
                    onClick={handleCopyLink}
                    aria-label="Copy link"
                  >
                    {copied ? (
                      <Check className="size-4" strokeWidth={2.5} aria-hidden="true" />
                    ) : (
                      <Copy className="size-4" strokeWidth={2.5} aria-hidden="true" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Copy link</TooltipContent>
              </Tooltip>

              {/* QR Code Trigger */}
              <QrCodeModal slug={cleanSlug} title={cleanTitle} />

              {/* Delete Button (in action row, red outline style) */}
              <DeleteConfirmationDialog
                linkId={id}
                onConfirm={handleDelete}
                isLinkDetailsPage
              />
            </div>
          </div>
        </div>

        {/* Destination URL */}
        <div className="space-y-1.5 min-w-0">
          <p className="text-[12px] font-extrabold uppercase tracking-wider text-wolf">
            Original Destination
          </p>
          <a
            href={original_link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm font-semibold text-wolf hover:text-duo-blue hover:underline transition-colors min-w-0"
          >
            <ExternalLink className="size-4 shrink-0 text-duo-blue" />
            <span className="truncate max-w-full block">{original_link}</span>
          </a>
        </div>

        {/* Stat Counter */}
        <div className="p-4 sm:p-5 bg-duo-tint-info-bg rounded-2xl border-2 border-duo-tint-info-border flex items-center gap-4">
          <div className="size-12 sm:size-14 rounded-2xl bg-duo-blue text-white flex items-center justify-center shadow-duo-blue-sm shrink-0">
            <MousePointerClick className="size-6 sm:size-7" strokeWidth={2.5} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-2xl sm:text-3xl font-black text-eel leading-none">
              {clicks}
            </p>
            <p className="text-xs font-extrabold uppercase tracking-wider text-duo-blue-dark mt-1">
              Total Clicks Tracked
            </p>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
