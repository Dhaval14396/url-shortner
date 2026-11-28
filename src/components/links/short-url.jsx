import { cn } from "@/lib/utils";

// Displays a short URL in lowercase, with no uppercase or letter spacing
export function ShortUrl({ host, slug, className }) {
  return (
    <span className={cn("inline-flex items-center lowercase normal-case tracking-normal gap-0", className)}>
      <span className="truncate max-w-[140px] sm:max-w-none text-wolf font-semibold">
        {host || "short.link"}
      </span>
      <span className="text-eel font-extrabold shrink-0">/{slug}</span>
    </span>
  );
}
