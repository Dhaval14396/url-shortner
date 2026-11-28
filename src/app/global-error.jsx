"use client";

import { AlertCircle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

import "./globals.css";

// Catches critical root layout errors and provides an emergency reload shell
export default function GlobalError({ error: _error, reset }) {
  return (
    <html lang="en">
      <body className="font-sans bg-polar text-eel min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border-2 border-swan p-6 sm:p-8 text-center shadow-[0_8px_0_#E5E5E5] space-y-5">
          <div className="size-16 rounded-3xl bg-duo-tint-error-bg border-2 border-duo-red flex items-center justify-center text-duo-red-dark mx-auto shadow-[0_4px_0_#EA2B2B]">
            <AlertCircle className="size-8 stroke-[2.5]" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-black text-eel">
              Application Error
            </h1>
            <p className="text-sm font-semibold text-wolf">
              A critical error occurred while rendering the page.
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-2.5">
            <Button
              onClick={() => reset()}
              variant="default"
              size="lg"
              className="w-full"
            >
              <RotateCcw className="size-5 mr-2 stroke-[3]" aria-hidden="true" />
              Reload Page
            </Button>
            <a
              href="/"
              className="inline-flex items-center justify-center h-12 rounded-2xl bg-swan text-eel font-extrabold text-sm hover:bg-swan-dark transition-colors"
            >
              Back to Home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
