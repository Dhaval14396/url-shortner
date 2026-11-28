// Maps raw database errors to safe, user-friendly error messages

// Database error code translation map
const ERROR_MAP = {
  "23505": { code: "DUPLICATE", message: "That short link slug is already taken. Please choose another." },
  "23502": { code: "INVALID_INPUT", message: "A required field is missing. Please check your submission." },
  "23514": { code: "INVALID_INPUT", message: "Some submitted values are not allowed." },
  "22P02": { code: "INVALID_INPUT", message: "The provided identifier is invalid." },
  "42501": { code: "FORBIDDEN", message: "You don't have permission to perform this action." },
  "42703": { code: "SCHEMA_ERROR", message: "Database schema mismatch. Please contact support." },

  PGRST116: { code: "NOT_FOUND", message: "We couldn't find the requested link." },
  PGRST204: { code: "SCHEMA_ERROR", message: "Database column not found." },

  UNAUTHENTICATED: { code: "UNAUTHENTICATED", message: "Your session has expired. Please sign in again." },
  RATE_LIMITED: { code: "RATE_LIMITED", message: "Too many requests. Please slow down and try again in a moment." },
  RESERVED_SLUG: { code: "INVALID_INPUT", message: "This slug is reserved for system routes. Please choose a different one." },
};

// Converts an error into a standardized { code, message } object
export function toAppError(error, fallbackMessage) {
  if (!error) {
    return {
      code: "UNKNOWN",
      message: fallbackMessage || "An unexpected error occurred. Please try again.",
    };
  }

  const rawMsg = (error.message || String(error)).toLowerCase();
  const code = (error.code || "").toString().toLowerCase();

  // Network and offline failures
  if (
    code === "network" ||
    error.status === 0 ||
    rawMsg.includes("failed to fetch") ||
    rawMsg.includes("network") ||
    rawMsg.includes("fetch failed") ||
    rawMsg.includes("offline")
  ) {
    return {
      code: "NETWORK",
      message: "You're offline. Check your connection and try again.",
    };
  }

  // Already standardized error object
  if (typeof error === "object" && error !== null && "code" in error && "message" in error) {
    const known = ERROR_MAP[error.code];
    if (known) return known;
    return {
      code: String(error.code),
      message: error.message || fallbackMessage || "Something went wrong.",
    };
  }

  // Database error with error code
  if (typeof error === "object" && error !== null && "code" in error) {
    const mapped = ERROR_MAP[error.code];
    if (mapped) return mapped;
  }

  return {
    code: "UNKNOWN",
    message: fallbackMessage || "Something went wrong. Please try again.",
  };
}

// Maps authentication errors to safe, user-friendly error codes and messages
export function toAuthError(error, fallbackMessage) {
  if (!error) {
    return {
      code: "UNKNOWN",
      message: fallbackMessage || "An unexpected error occurred. Please try again.",
    };
  }

  // Already standardized error object
  if (typeof error === "object" && error !== null && error.code && error.message) {
    if (
      error.code === "USERNAME_TAKEN" ||
      error.code === "INVALID_CREDENTIALS" ||
      error.code === "RATE_LIMITED" ||
      error.code === "NETWORK" ||
      error.code === "UNAUTHENTICATED" ||
      error.code === "VALIDATION_ERROR"
    ) {
      return error;
    }
  }

  const rawMsg = (error.message || String(error)).toLowerCase();
  const status = error.status || 0;
  const code = (error.code || "").toString().toLowerCase();

  // Network and offline failures
  if (
    code === "network" ||
    status === 0 ||
    rawMsg.includes("failed to fetch") ||
    rawMsg.includes("network") ||
    rawMsg.includes("fetch failed") ||
    rawMsg.includes("offline")
  ) {
    return {
      code: "NETWORK",
      message: "You're offline. Check your connection and try again.",
    };
  }

  // Rate limiting errors
  if (
    code === "over_request_rate_limit" ||
    code === "over_email_send_rate_limit" ||
    code === "rate_limited" ||
    status === 429 ||
    rawMsg.includes("rate limit") ||
    rawMsg.includes("too many attempts")
  ) {
    return {
      code: "RATE_LIMITED",
      message: "Too many attempts. Please wait a few minutes and try again.",
    };
  }

  // Duplicate user or username taken
  if (
    code === "user_already_exists" ||
    code === "username_taken" ||
    status === 422 ||
    (status === 400 && (rawMsg.includes("already registered") || rawMsg.includes("already exists") || rawMsg.includes("unique"))) ||
    rawMsg.includes("user already exists") ||
    rawMsg.includes("already registered")
  ) {
    return {
      code: "USERNAME_TAKEN",
      message: "That username is taken",
    };
  }

  // Invalid login credentials
  if (
    code === "invalid_credentials" ||
    code === "invalid_grant" ||
    rawMsg.includes("invalid login credentials") ||
    rawMsg.includes("invalid credentials")
  ) {
    return {
      code: "INVALID_CREDENTIALS",
      message: "Invalid username or password.",
    };
  }

  // Unauthenticated or expired session
  if (code === "unauthenticated" || status === 401) {
    return {
      code: "UNAUTHENTICATED",
      message: "Your session has expired. Please log in again.",
    };
  }

  // Validation errors
  if (code === "validation_error") {
    return {
      code: "VALIDATION_ERROR",
      message: error.message || "Invalid input provided.",
    };
  }

  return {
    code: "AUTH_FAILED",
    message: fallbackMessage || "Authentication failed. Please check your credentials.",
  };
}
