// Shared URL validation helpers for client forms, server actions, and redirects

// Validates destination URL protocol and blocks redirect loops back to this domain
export function validateDestinationUrl(urlString, appOrigin) {
  if (!urlString || typeof urlString !== "string") {
    return { valid: false, error: "Please enter a destination URL." };
  }

  const trimmed = urlString.trim();

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: "Please enter a valid URL (e.g. https://example.com)." };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { valid: false, error: "Only HTTP and HTTPS links are allowed." };
  }

  if (appOrigin) {
    try {
      const appHost = new URL(appOrigin).host;
      if (parsed.host === appHost) {
        return { valid: false, error: "You cannot shorten a link that points back to this domain." };
      }
    } catch {
      // Ignore URL parse error on appOrigin
    }
  }

  return { valid: true };
}

// Checks if a stored destination URL uses a safe HTTP or HTTPS protocol
export function isValidDestination(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}
