import * as React from "react";

import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";

const alertVariants = cva(
  "relative w-full rounded-2xl border-2 px-5 py-4 text-sm font-semibold grid has-[>svg]:grid-cols-[calc(var(--spacing)*5)_1fr] grid-cols-[0_1fr] has-[>svg]:gap-x-3 gap-y-1 items-start [&>svg]:size-5 [&>svg]:translate-y-0.5",
  {
    variants: {
      variant: {
        default:
          "bg-white border-swan text-eel [&>svg]:text-duo-blue",
        info:
          "bg-duo-tint-info-bg border-duo-tint-info-border text-duo-blue-dark [&>svg]:text-duo-blue",
        success:
          "bg-duo-tint-success-bg border-duo-tint-success-border text-duo-tint-success-text [&>svg]:text-duo-green",
        warning:
          "bg-duo-tint-warning-bg border-duo-tint-warning-border text-duo-tint-warning-text [&>svg]:text-duo-orange-dark",
        destructive:
          "bg-duo-tint-error-bg border-duo-red text-duo-tint-error-text [&>svg]:text-duo-red",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Alert({ className, variant, ...props }) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

function AlertTitle({ className, ...props }) {
  return (
    <div
      data-slot="alert-title"
      className={cn("col-start-2 line-clamp-1 font-extrabold tracking-tight text-base", className)}
      {...props}
    />
  );
}

function AlertDescription({ className, ...props }) {
  return (
    <div
      data-slot="alert-description"
      className={cn("col-start-2 text-sm font-semibold opacity-90", className)}
      {...props}
    />
  );
}

export { Alert, AlertTitle, AlertDescription };
