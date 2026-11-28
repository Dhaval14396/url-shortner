"use client";

import { useRef, useState } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Displays a tooltip with full text on hover only when the content is truncated
export function TruncatedTooltip({ text, children, className }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);

  const handlePointerEnter = () => {
    const el = triggerRef.current;
    if (el && el.scrollWidth > el.clientWidth) {
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  const handlePointerLeave = () => {
    setOpen(false);
  };

  return (
    <Tooltip
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) setOpen(false);
      }}
    >
      <TooltipTrigger
        asChild
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
      >
        <span
          ref={triggerRef}
          className={className || "min-w-0 max-w-full truncate block"}
        >
          {children}
        </span>
      </TooltipTrigger>
      {open && (
        <TooltipContent className="max-w-md break-all">
          {text}
        </TooltipContent>
      )}
    </Tooltip>
  );
}
