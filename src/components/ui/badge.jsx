import * as React from "react";

import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-extrabold uppercase tracking-wider select-none shrink-0 transition-colors",
  {
    variants: {
      variant: {
        default:
          "bg-duo-tint-info-bg text-duo-blue-dark border-duo-tint-info-border",
        success:
          "bg-duo-tint-success-bg text-duo-tint-success-text border-duo-tint-success-border",
        error:
          "bg-duo-tint-error-bg text-duo-tint-error-text border-duo-tint-error-border",
        warning:
          "bg-duo-tint-warning-bg text-duo-tint-warning-text border-duo-tint-warning-border",
        neutral:
          "bg-polar text-wolf border-swan",
        green:
          "bg-duo-green text-white border-duo-green-dark",
        blue:
          "bg-duo-blue text-white border-duo-blue-dark",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({ className, variant, ...props }) {
  return (
    <span
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
