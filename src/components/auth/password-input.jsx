"use client";

import { useState } from "react";

import { Eye, EyeOff } from "lucide-react";

import { FormControl } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

// Password input with a visibility toggle that prevents focus-triggered validation
export function PasswordInput({
  field,
  placeholder,
  autoComplete,
  disabled,
  ariaLabelShow = "Show password",
  ariaLabelHide = "Hide password",
  onValueChange,
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative">
      <FormControl>
        <Input
          type={showPassword ? "text" : "password"}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          className="pr-12"
          {...field}
          onChange={(e) => {
            field.onChange(e);
            onValueChange?.(e);
          }}
        />
      </FormControl>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setShowPassword((prev) => !prev)}
        className="absolute right-3 top-1/2 -translate-y-1/2 size-9 rounded-xl flex items-center justify-center text-wolf hover:text-eel hover:bg-polar cursor-pointer transition-colors"
        aria-label={showPassword ? ariaLabelHide : ariaLabelShow}
      >
        {showPassword ? (
          <EyeOff className="size-5" strokeWidth={2.5} aria-hidden="true" />
        ) : (
          <Eye className="size-5" strokeWidth={2.5} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
