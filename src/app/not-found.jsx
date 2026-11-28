import Link from "next/link";

import { Compass, Home } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
      <div className="max-w-md w-full bg-white rounded-3xl border-2 border-swan p-6 sm:p-8 text-center shadow-duo-card-lg space-y-5 sm:space-y-6">
        <div className="size-16 sm:size-20 rounded-3xl bg-duo-tint-warning-bg border-2 border-duo-tint-warning-border flex items-center justify-center text-duo-orange-dark mx-auto shadow-duo-orange">
          <Compass className="size-8 sm:size-10" strokeWidth={2.5} aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-black uppercase tracking-widest text-duo-orange-dark bg-duo-tint-warning-bg border border-duo-tint-warning-border px-3 py-1 rounded-full inline-block">
            Error 404
          </span>
          <h1 className="text-3xl font-black text-eel pt-1">
            Page Not Found
          </h1>
          <p className="text-sm sm:text-base font-semibold text-wolf">
            Looks like you wandered off the path! The page you were looking for doesn’t exist.
          </p>
        </div>

        <div className="pt-2">
          <Button asChild variant="default" size="lg" className="w-full">
            <Link href="/">
              <Home className="size-5 mr-2" strokeWidth={2.5} aria-hidden="true" />
              Back to Safety
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
