"use client";

import { Toaster as Sonner } from "sonner";

const Toaster = ({ ...props }) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group font-sans rounded-2xl border-2 border-swan bg-white p-4 text-eel shadow-lg text-[15px] font-bold flex items-center gap-3",
          description: "text-wolf text-xs font-semibold",
          actionButton:
            "bg-duo-green text-white font-extrabold uppercase tracking-wider text-xs rounded-xl px-3 py-1.5 shadow-[0_2px_0_#58A700]",
          cancelButton:
            "bg-polar text-wolf font-extrabold uppercase tracking-wider text-xs rounded-xl px-3 py-1.5 border-2 border-swan",
          success:
            "!bg-duo-tint-success-bg !border-duo-green !text-duo-tint-success-text",
          error:
            "!bg-duo-tint-error-bg !border-duo-red !text-duo-tint-error-text",
          info:
            "!bg-duo-tint-info-bg !border-duo-tint-info-border !text-duo-blue-dark",
          warning:
            "!bg-duo-tint-warning-bg !border-duo-yellow !text-duo-tint-warning-text",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
