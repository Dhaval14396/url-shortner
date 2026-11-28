// Domain used to generate internal placeholder emails for username-only auth
export const AUTH_EMAIL_DOMAIN =
  process.env.NEXT_PUBLIC_AUTH_EMAIL_DOMAIN || "shortly.internal";

// Normalizes username to lowercase and trims whitespace
export function normalizeUsername(username) {
  return (username || "").trim().toLowerCase();
}

// Converts a username into a placeholder email for auth
export function usernameToEmail(username) {
  const clean = normalizeUsername(username);
  return `${clean}@${AUTH_EMAIL_DOMAIN}`;
}

// Extracts username from an email address
export function emailToUsername(email) {
  if (!email) return "";
  return email.split("@")[0] || "";
}

// Validates that a redirect path is internal to prevent open redirects
export function validateRedirectTo(path) {
  if (!path || typeof path !== "string") return "/dashboard";
  if (path.startsWith("/") && !path.startsWith("//") && !path.includes("\\") && !path.includes(":")) {
    return path;
  }
  return "/dashboard";
}
