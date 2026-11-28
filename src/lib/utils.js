import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Combines Tailwind class names cleanly
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Groups analytics clicks by location (city or country) for bar charts
export const getCountryClickData = (analyticsData = []) => {
  const locationStats = analyticsData.reduce((acc, { city, country }) => {
    const safeLocation = city || country || "Unknown";
    acc[safeLocation] = (acc[safeLocation] || 0) + 1;
    return acc;
  }, {});

  return Object.entries(locationStats).map(([location, clicks]) => ({
    name: location,
    clicks,
  }));
};

// Groups analytics clicks by device for pie charts
export const getDeviceClickData = (analyticsData = []) => {
  const deviceStats = analyticsData.reduce((acc, { device }) => {
    const safeDevice = device || "desktop";
    acc[safeDevice] = (acc[safeDevice] || 0) + 1;
    return acc;
  }, {});

  return Object.entries(deviceStats).map(([device, clicks]) => ({
    name: device,
    value: clicks,
  }));
};

// Capitalizes the first letter of each word in a title for display
export function capitalizeTitle(str) {
  if (!str || typeof str !== "string") return "";
  return str
    .split(" ")
    .map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1) : ""))
    .join(" ");
}

// Formats a slug or path to lowercase
export function formatSlug(str) {
  if (!str || typeof str !== "string") return "";
  return str.toLowerCase();
}

// Formats large numbers compactly (e.g., 1.2k, 3.4M)
export function formatCompactNumber(num) {
  const n = Number(num) || 0;
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);
}

// Returns the public application host (e.g., localhost:3000 or trim.ly)
export function getAppHost() {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    try {
      return new URL(process.env.NEXT_PUBLIC_APP_URL).host;
    } catch {
      // Fallback to window host below
    }
  }
  if (typeof window !== "undefined" && window.location?.host) {
    return window.location.host;
  }
  return "short.link";
}
