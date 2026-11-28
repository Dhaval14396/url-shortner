"use client";

import { useEffect } from "react";

import Link from "next/link";

import { AlertCircle, Home, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

import { logError } from "@/lib/logger";

// Catches unhandled errors in route trees and offers a retry button
export default function RootError({ error, reset }) {
  useEffect(() => {
    logError("Root error boundary caught error", error);
  }, [error]);

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="flex flex-col items-center justify-center min-h-[70vh] max-w-xl mx-auto px-4 sm:px-6 py-8 sm:py-12 text-center"
    >
      <div className="size-20 rounded-3xl bg-duo-tint-error-bg border-2 border-duo-red flex items-center justify-center text-duo-red mb-6 shadow-duo-red">
        <AlertCircle className="size-10" strokeWidth={2.5} aria-hidden="true" />
      </div>

      <h1 className="text-3xl sm:text-4xl font-black text-eel tracking-tight">
        Something unexpected happened
      </h1>
      <p className="mt-3 sm:mt-4 text-base sm:text-lg text-wolf font-semibold leading-relaxed">
        We encountered a momentary glitch. Please try again or head back to the homepage.
      </p>

      <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
        <Button
          onClick={() => reset()}
          variant="default"
          size="lg"
          className="w-full sm:w-auto"
        >
          <RotateCcw className="size-5 mr-2" strokeWidth={2.5} aria-hidden="true" />
          Try Again
        </Button>
        <Button
          asChild
          variant="secondary"
          size="lg"
          className="w-full sm:w-auto"
        >
          <Link href="/">
            <Home className="size-5 mr-2 stroke-[2.5]" />
            Back to Home
          </Link>
        </Button>
      </div>
    </div>
  );
}
