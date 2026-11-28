import Link from "next/link";

import { FOOTER_LINKS } from "@/constants";

export default function Footer() {
  return (
    <footer className="mt-auto py-8 sm:py-10 pb-[max(2rem,env(safe-area-inset-bottom))] border-t-2 border-swan bg-polar text-wolf text-sm font-semibold">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6 text-center sm:text-left">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-3">
          <span className="font-extrabold text-eel lowercase text-base sm:text-lg">
            shortly<span className="text-duo-green">.</span>
          </span>
          <span className="text-hare hidden sm:inline">•</span>
          <span className="text-xs sm:text-sm">Fast, friendly & playful link shortener</span>
        </div>

        {FOOTER_LINKS.length > 0 && (
          <nav aria-label="Footer Navigation" className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-wolf hover:text-eel transition-colors font-bold text-xs uppercase tracking-wider min-h-[44px] flex items-center"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="text-xs text-hare font-bold">
          &copy; {new Date().getFullYear()} Shortly. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
