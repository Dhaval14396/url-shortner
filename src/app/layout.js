import { Nunito } from "next/font/google";

import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

import Footer from "@/components/layout/footer";
import Header from "@/components/layout/header";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-nunito",
});

export const viewport = {
  themeColor: "#58CC02",
};

export const metadata = {
  title: {
    default: "Shortly | Playful URL Shortener",
    template: "%s | Shortly",
  },
  description: "Shorten URLs, track clicks, and generate QR codes in seconds.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "Shortly | Playful URL Shortener",
    description: "Shorten URLs, track clicks, and generate QR codes in seconds.",
    siteName: "Shortly",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shortly | Playful URL Shortener",
    description: "Shorten URLs, track clicks, and generate QR codes in seconds.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={nunito.variable}>
      <body className="font-sans bg-snow text-eel min-h-screen flex flex-col antialiased selection:bg-duo-tint-info-bg selection:text-duo-blue-dark">
        {/* Accessible skip link for keyboard users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-white focus:border-2 focus:border-duo-blue focus:rounded-2xl focus:shadow-duo-blue focus:text-duo-blue focus:font-black"
        >
          Skip to main content
        </a>
        <Header />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Toaster richColors position="top-center" />
        <Footer />
      </body>
    </html>
  );
}
