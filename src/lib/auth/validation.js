import { z } from "zod";

import { normalizeUsername } from "./constants";

export const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;
export const USERNAME_ERROR_MESSAGE = "Use 3 to 20 letters, numbers or underscores.";

// Shared validator function used across client forms and server actions
export function validateUsername(username) {
  const clean = normalizeUsername(username);
  if (!clean) {
    return { valid: false, error: "Username is required", value: "" };
  }
  if (!USERNAME_REGEX.test(clean)) {
    return { valid: false, error: USERNAME_ERROR_MESSAGE, value: clean };
  }
  return { valid: true, error: null, value: clean };
}

export const usernameSchema = z
  .string()
  .transform((val) => normalizeUsername(val))
  .refine((val) => val.length > 0, {
    message: "Username is required",
  })
  .refine((val) => USERNAME_REGEX.test(val), {
    message: USERNAME_ERROR_MESSAGE,
  });

export const passwordSchema = z
  .string()
  .min(1, "Password is required")
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password cannot exceed 72 characters (bcrypt limit)");

export const loginSchema = z.object({
  username: usernameSchema,
  password: z.string().min(1, "Password is required"),
});

export const signupSchema = z
  .object({
    username: usernameSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
