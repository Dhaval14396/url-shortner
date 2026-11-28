import * as React from "react";

import { cn } from "@/lib/utils";

function Input({
  className,
  type,
  ...props
}) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-12 w-full min-w-0 rounded-2xl border-2 border-swan bg-polar px-4 py-2 text-base font-bold text-eel placeholder:text-hare placeholder:font-semibold transition-all duration-150 outline-none",
        "focus:bg-white focus:border-duo-blue focus:ring-4 focus:ring-duo-blue/20",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-swan/50 disabled:text-hare",
        "aria-invalid:border-duo-red aria-invalid:bg-duo-tint-error-bg/30 aria-invalid:ring-4 aria-invalid:ring-duo-red/20",
        className
      )}
      {...props}
    />
  );
}

export { Input };
