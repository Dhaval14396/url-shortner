// QR code generation and export utilities

// Returns absolute URL for a slug with optional tracking parameter
export function getAbsoluteShortUrl(slug, withTracking = true) {
  const base =
    process.env.NEXT_PUBLIC_APP_URL ||
    (typeof window !== "undefined"
      ? window.location.origin
      : "https://shortly.app");

  const cleanBase = base.replace(/\/+$/, "");
  const trackingParam = withTracking ? "?src=qr" : "";
  return `${cleanBase}/${slug}${trackingParam}`;
}

// Sanitizes a slug for safe filenames
export function sanitizeSlugForFilename(slug) {
  return (slug || "link").replace(/[^a-zA-Z0-9_-]/g, "_");
}

// Generates a high-resolution PNG data URL client-side
export async function generateQrPngDataUrl(text, { color = "#000000", width = 1024 } = {}) {
  const QRCode = (await import("qrcode")).default;
  return QRCode.toDataURL(text, {
    width,
    margin: 4,
    errorCorrectionLevel: "M",
    color: {
      dark: color,
      light: "#FFFFFF",
    },
  });
}

// Generates a standalone valid vector SVG string client-side
export async function generateQrSvgString(text, { color = "#000000" } = {}) {
  const QRCode = (await import("qrcode")).default;
  return QRCode.toString(text, {
    type: "svg",
    margin: 4,
    errorCorrectionLevel: "M",
    color: {
      dark: color,
      light: "#FFFFFF",
    },
  });
}

// Triggers a file download from a Blob with mobile fallback
export async function downloadBlob(blob, filename) {
  const isIOS =
    typeof navigator !== "undefined" &&
    /iPad|iPhone|iPod/.test(navigator.userAgent || "");

  if (isIOS && navigator.canShare && navigator.canShare({ files: [new File([blob], filename, { type: blob.type })] })) {
    try {
      await navigator.share({
        files: [new File([blob], filename, { type: blob.type })],
        title: filename,
      });
      return;
    } catch {
      // User cancelled share, proceed to standard download
    }
  }

  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = filename;
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 1000);
}
