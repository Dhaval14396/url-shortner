"use client";

import { useEffect } from "react";

import { AlertCircle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

import { logError } from "@/lib/logger";

export default function DashboardErrorPage({ error, reset }) {
  useEffect(() => {
    logError("Dashboard error boundary caught error", error);
  }, [error]);

  return (
    <main
      role="alert"
      aria-live="assertive"
      className="flex flex-col items-center justify-center min-h-[70vh] max-w-xl mx-auto px-4 sm:px-6 py-8 sm:py-12 text-center"
    >
      <div className="size-20 rounded-3xl bg-duo-tint-error-bg border-2 border-duo-red flex items-center justify-center text-duo-red mb-6 shadow-duo-red">
        <AlertCircle className="size-10" strokeWidth={2.5} aria-hidden="true" />
      </div>

      <h1 className="text-3xl sm:text-4xl font-black text-eel tracking-tight">
        Oops, something went wrong!
      </h1>
      <p className="mt-3 sm:mt-4 text-base sm:text-lg text-wolf font-semibold leading-relaxed">
        We ran into a hiccup loading your dashboard. Don&apos;t worry, your links are safe and sound.
      </p>

      <div className="mt-8 w-full sm:w-auto">
        <Button
          onClick={() => reset()}
          variant="destructive"
          size="lg"
          className="w-full sm:w-auto"
        >
          <RotateCcw className="size-5 mr-2" strokeWidth={2.5} aria-hidden="true" />
          Try Again
        </Button>
      </div>
    </main>
  );
}
