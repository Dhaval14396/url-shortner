import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }) {
  return (
    <div
      role="status"
      data-slot="skeleton"
      className={cn("bg-polar border-2 border-swan rounded-2xl animate-pulse", className)}
      {...props}
    />
  );
}

export { Skeleton };
