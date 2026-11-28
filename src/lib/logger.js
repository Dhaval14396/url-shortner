// Structured logger that suppresses sensitive tokens and credentials

const IS_PROD = process.env.NODE_ENV === "production";

// Strips sensitive keys like tokens, passwords, and secrets from context
function sanitizeContext(context = {}) {
  const SENSITIVE_KEYS = ["password", "token", "secret", "cookie", "authorization", "anon_key"];
  const sanitized = {};

  for (const [key, val] of Object.entries(context || {})) {
    if (SENSITIVE_KEYS.some((s) => key.toLowerCase().includes(s))) {
      sanitized[key] = "[REDACTED]";
    } else {
      sanitized[key] = val;
    }
  }

  return sanitized;
}

// Logs an error message and sanitized context
export function logError(message, error, context = {}) {
  const safeCtx = sanitizeContext(context);
  const errorDetails = error instanceof Error
    ? { name: error.name, message: error.message, stack: IS_PROD ? undefined : error.stack }
    : error;

  if (IS_PROD) {
    console.error(
      JSON.stringify({
        level: "error",
        timestamp: new Date().toISOString(),
        message,
        error: errorDetails,
        context: safeCtx,
      })
    );
  } else {
    console.error(`[ERROR] ${message}`, { error: errorDetails, ...safeCtx });
  }
}

// Logs a warning message and sanitized context
export function logWarn(message, context = {}) {
  const safeCtx = sanitizeContext(context);
  if (IS_PROD) {
    console.warn(
      JSON.stringify({
        level: "warn",
        timestamp: new Date().toISOString(),
        message,
        context: safeCtx,
      })
    );
  } else {
    console.warn(`[WARN] ${message}`, safeCtx);
  }
}

// Logs an informational message in development only
export function logInfo(message, context = {}) {
  if (IS_PROD) return;
  console.info(`[INFO] ${message}`, sanitizeContext(context));
}
