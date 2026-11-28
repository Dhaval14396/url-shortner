"use client";

import { useEffect, useState } from "react";

import { Check, Copy, Download, Info, Loader2, QrCode } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import {
  downloadBlob,
  generateQrPngDataUrl,
  generateQrSvgString,
  getAbsoluteShortUrl,
  sanitizeSlugForFilename,
} from "@/lib/qr";
import { capitalizeTitle, formatSlug } from "@/lib/utils";

// High-contrast palette (all >7:1 contrast on white for guaranteed scannability)
const HIGH_CONTRAST_COLORS = [
  { label: "Classic Black", hex: "#000000", border: "#4B4B4B" },
  { label: "Forest Green", hex: "#1E5E00", border: "#144200" },
  { label: "Deep Blue", hex: "#0C4A6E", border: "#072B40" },
  { label: "Deep Purple", hex: "#4A154B", border: "#2E0D2F" },
];

export function QrCodeModal({ slug, title }) {
  const [open, setOpen] = useState(false);
  const [qrColor, setQrColor] = useState(HIGH_CONTRAST_COLORS[0].hex);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);

  const cleanSlug = formatSlug(slug);
  const cleanTitle = capitalizeTitle(title);

  // Full absolute short URL with scan attribution parameter (?src=qr)
  const fullShortUrl = getAbsoluteShortUrl(cleanSlug, true);
  const displayUrl = getAbsoluteShortUrl(cleanSlug, false);

  // Generate QR preview when modal opens or color changes
  useEffect(() => {
    let active = true;
    if (!open || !cleanSlug) return;

    queueMicrotask(() => {
      if (active) setLoading(true);
    });

    generateQrPngDataUrl(fullShortUrl, { color: qrColor, width: 480 })
      .then((dataUrl) => {
        if (active) {
          setPreviewUrl(dataUrl);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setLoading(false);
          toast.error("Could not render QR code preview.", {
            description: err.message,
          });
        }
      });

    return () => {
      active = false;
    };
  }, [open, cleanSlug, qrColor, fullShortUrl]);

  // High-resolution PNG download (1024x1024px, 300 DPI ready, solid white background)
  const handleDownloadPng = async () => {
    try {
      setDownloading(true);
      const highResDataUrl = await generateQrPngDataUrl(fullShortUrl, {
        color: qrColor,
        width: 1024,
      });

      const response = await fetch(highResDataUrl);
      const blob = await response.blob();
      const filename = `qr-${sanitizeSlugForFilename(cleanSlug)}.png`;

      await downloadBlob(blob, filename);
      toast.success("High-resolution PNG downloaded!");
    } catch (err) {
      toast.error("Failed to download PNG.", { description: err.message });
    } finally {
      setDownloading(false);
    }
  };

  // Standalone vector SVG download
  const handleDownloadSvg = async () => {
    try {
      setDownloading(true);
      const svgString = await generateQrSvgString(fullShortUrl, { color: qrColor });
      const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const filename = `qr-${sanitizeSlugForFilename(cleanSlug)}.svg`;

      await downloadBlob(blob, filename);
      toast.success("Vector SVG downloaded!");
    } catch (err) {
      toast.error("Failed to download SVG.", { description: err.message });
    } finally {
      setDownloading(false);
    }
  };

  // Copy PNG image directly to clipboard
  const handleCopyImage = async () => {
    try {
      if (!navigator.clipboard || typeof ClipboardItem === "undefined") {
        toast.error("Image clipboard copy is not supported in this browser.");
        return;
      }

      const highResDataUrl = await generateQrPngDataUrl(fullShortUrl, {
        color: qrColor,
        width: 1024,
      });
      const response = await fetch(highResDataUrl);
      const blob = await response.blob();

      await navigator.clipboard.write([
        new ClipboardItem({
          "image/png": blob,
        }),
      ]);

      setCopiedImage(true);
      toast.success("QR code copied to clipboard!");
      setTimeout(() => setCopiedImage(false), 2000);
    } catch (err) {
      toast.error("Could not copy image.", { description: err.message });
    }
  };

  if (!slug) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              aria-label="QR code"
              className="size-11 rounded-2xl cursor-pointer hover:border-duo-blue text-duo-blue shrink-0"
            >
              <QrCode className="size-5" />
            </Button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>QR code</TooltipContent>
      </Tooltip>

      <DialogContent className="max-w-md w-[calc(100vw-2rem)] sm:w-full max-h-[90vh] overflow-y-auto overflow-x-hidden p-4 sm:p-6 gap-4 sm:gap-5">
        <DialogHeader className="space-y-1 pr-8 sm:pr-0">
          <DialogTitle className="text-2xl font-black text-eel flex items-center gap-2.5">
            <span className="size-9 rounded-xl bg-duo-tint-info-bg border-2 border-duo-tint-info-border flex items-center justify-center text-duo-blue shrink-0">
              <QrCode className="size-5 stroke-[2.5]" />
            </span>
            <span>QR Code</span>
          </DialogTitle>
          <p className="text-sm font-semibold text-wolf truncate max-w-full">
            {cleanTitle || `/${cleanSlug}`}
          </p>
        </DialogHeader>

        {/* QR Preview Card */}
        <div className="flex flex-col items-center justify-center p-4 sm:p-5 bg-white rounded-2xl border-2 border-swan shadow-duo-card space-y-3">
          <div className="size-44 sm:size-48 max-w-[200px] w-full aspect-square bg-white flex items-center justify-center">
            {loading ? (
              <div className="flex flex-col items-center justify-center gap-2 text-wolf">
                <Loader2 className="size-6 animate-spin text-duo-blue" aria-hidden="true" />
                <span className="text-xs font-bold">Rendering QR</span>
              </div>
            ) : previewUrl ? (
              <img
                src={previewUrl}
                alt={`QR Code for ${displayUrl}`}
                className="size-44 sm:size-48 max-w-[200px] w-full aspect-square object-contain"
              />
            ) : (
              <div className="flex items-center justify-center text-xs font-bold text-duo-red">
                Failed to render
              </div>
            )}
          </div>
          <div className="w-full text-center px-2">
            <p className="text-xs font-bold text-wolf break-all max-w-full">
              {displayUrl}
            </p>
          </div>
        </div>

        {/* Helper Hint: Scans Counted in Analytics */}
        <div className="flex items-start gap-2.5 bg-duo-tint-info-bg border-2 border-duo-tint-info-border rounded-2xl p-3 sm:p-3.5 text-xs text-duo-blue-dark font-bold">
          <Info className="size-4 shrink-0 mt-0.5 text-duo-blue stroke-[2.5]" />
          <span className="leading-relaxed">
            Scans open your short link and are automatically counted in your click analytics. Minimum recommended print size: 2 cm × 2 cm.
          </span>
        </div>

        {/* Color Palette Options */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <span className="text-xs font-extrabold uppercase tracking-wider text-wolf shrink-0">
            QR Color:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {HIGH_CONTRAST_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => setQrColor(c.hex)}
                className={`size-11 sm:size-10 flex items-center justify-center rounded-xl border-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue ${
                  qrColor === c.hex
                    ? "border-duo-blue bg-duo-tint-info-bg shadow-duo-info"
                    : "border-swan hover:border-wolf bg-white hover:bg-polar shadow-duo-card-sm"
                }`}
                aria-label={`Select ${c.label}`}
              >
                <span
                  className="size-5 rounded-full border-2 block"
                  style={{ backgroundColor: c.hex, borderColor: c.border }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons: PNG, SVG, Copy Image */}
        <div className="flex flex-col gap-2.5 pt-1">
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              type="button"
              variant="default"
              size="lg"
              disabled={downloading || loading}
              onClick={handleDownloadPng}
              className="w-full sm:flex-1 text-sm font-black"
            >
              <Download className="size-4 mr-1.5 stroke-[2.5]" aria-hidden="true" />
              {downloading ? "Downloading" : "Download PNG"}
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="lg"
              disabled={downloading || loading}
              onClick={handleDownloadSvg}
              className="w-full sm:flex-1 text-sm font-black"
            >
              <Download className="size-4 mr-1.5 stroke-[2.5]" />
              Download SVG
            </Button>
          </div>

          <Button
            type="button"
            variant="ghost"
            disabled={loading}
            onClick={handleCopyImage}
            className="w-full text-xs font-extrabold uppercase tracking-wider text-duo-blue hover:bg-duo-tint-info-bg min-h-[44px]"
          >
            {copiedImage ? (
              <>
                <Check className="size-4 mr-1.5 stroke-[3]" />
                Copied QR to Clipboard!
              </>
            ) : (
              <>
                <Copy className="size-4 mr-1.5 stroke-[2.5]" />
                Copy QR Image to Clipboard
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
