import * as React from "react";

import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl border-2 text-[15px] font-extrabold uppercase tracking-wider transition-all duration-100 ease-out select-none cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-duo-blue/30 disabled:pointer-events-none disabled:bg-swan disabled:text-hare disabled:border-swan disabled:shadow-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5 shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-duo-green text-white border-duo-green shadow-[0_4px_0_#58A700] hover:brightness-105 active:translate-y-1 active:shadow-none",
        secondary:
          "bg-white text-duo-blue border-swan shadow-[0_4px_0_#CECECE] hover:bg-polar active:translate-y-1 active:shadow-none",
        blue:
          "bg-duo-blue text-white border-duo-blue shadow-[0_4px_0_#1899D6] hover:brightness-105 active:translate-y-1 active:shadow-none",
        destructive:
          "bg-duo-red text-white border-duo-red shadow-[0_4px_0_#EA2B2B] hover:brightness-105 active:translate-y-1 active:shadow-none",
        outline:
          "bg-white text-eel border-swan shadow-[0_4px_0_#CECECE] hover:bg-polar active:translate-y-1 active:shadow-none",
        "outline-danger":
          "bg-white text-duo-red border-swan shadow-[0_4px_0_#CECECE] hover:bg-duo-tint-error-bg active:translate-y-1 active:shadow-none",
        ghost:
          "bg-transparent text-duo-blue border-transparent hover:bg-duo-tint-info-bg shadow-none active:translate-y-0",
        link:
          "bg-transparent text-duo-blue border-transparent underline-offset-4 hover:underline shadow-none active:translate-y-0 p-0 h-auto",
      },
      size: {
        default: "h-12 px-6",
        sm: "min-h-[44px] h-11 sm:h-10 px-4 text-[13px]",
        lg: "h-14 px-8 text-base",
        icon: "size-12 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
