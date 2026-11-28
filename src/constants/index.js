import {
  BarChart2,
  ClipboardEdit,
  Link2,
  LogIn,
  Paintbrush,
  QrCode,
  Settings,
  ShieldCheck,
} from "lucide-react";

// Reserved slugs that cannot be used as short links to prevent collision with routes
export const RESERVED_SLUGS = new Set([
  "login",
  "signup",
  "dashboard",
  "api",
  "auth",
  "link",
  "links",
  "admin",
  "settings",
  "profile",
  "about",
  "terms",
  "privacy",
  "favicon",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
  "not-found",
  "_next",
  "public",
  "static",
]);

// Checks whether a custom slug matches a reserved route name
export function isSlugReserved(slug) {
  if (!slug) return false;
  return RESERVED_SLUGS.has(slug.trim().toLowerCase());
}

// App navigation links used in the authenticated user menu
export const APP_LINKS = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "Dashboard",
    href: "/dashboard",
  },
];

// Footer navigation links for verified marketing and information pages
export const FOOTER_LINKS = [];

// Color palette options for charts and badges
export const CHART_PALETTE = [
  { name: "Macaw Blue", hex: "#1CB0F6" },
  { name: "Feather Green", hex: "#58CC02" },
  { name: "Fox Orange", hex: "#FF9600" },
  { name: "Beetle Purple", hex: "#CE82FF" },
  { name: "Cardinal Red", hex: "#FF4B4B" },
  { name: "Bee Yellow", hex: "#FFC800" },
];

// Marketing features list on the landing page
export const FEATURES = [
  {
    icon: Link2,
    title: "Instant Link Shortening",
    description:
      "Create short, clean URLs from any long link in one click.",
  },
  {
    icon: BarChart2,
    title: "Real-Time Analytics",
    description:
      "Track clicks, locations, and devices with clear charts.",
  },
  {
    icon: QrCode,
    title: "QR Code Generator",
    description:
      "Download PNG and SVG QR codes for any shortened link.",
  },
  {
    icon: ShieldCheck,
    title: "Privacy First",
    description:
      "Your data stays scoped to your account, and raw visitor IPs are never stored.",
  },
  {
    icon: Paintbrush,
    title: "Custom Slugs",
    description:
      "Pick your own slug to make links easy to read and share.",
  },
  {
    icon: Settings,
    title: "Simple Link Management",
    description:
      "Create, search, copy, or delete your links from one dashboard.",
  },
];

// Marketing walkthrough steps on the landing page
export const HOW_IT_WORKS = [
  {
    icon: LogIn,
    title: "1. Sign In to Get Started",
    description:
      "Create an account or log in to open your personal dashboard.",
  },
  {
    icon: ClipboardEdit,
    title: "2. Shorten Your Link",
    description:
      "Paste any long URL, add an optional custom slug, and create your short link.",
  },
  {
    icon: BarChart2,
    title: "3. Share & Track",
    description:
      "Copy your short link, download the QR code, and track clicks, locations, and devices.",
  },
];
