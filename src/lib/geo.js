import "server-only";

import { logError } from "@/lib/logger";

const IS_PROD = process.env.NODE_ENV === "production";
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 500;

// In-memory cache mapping IP or dev key to resolved geo object and expiration timestamp
const geoCache = new Map();

// In-flight promises map to deduplicate concurrent lookups for the same IP
const pendingLookups = new Map();

// Cleans expired entries when cache exceeds capacity limit
function pruneCache() {
  if (geoCache.size <= MAX_CACHE_ENTRIES) return;
  const now = Date.now();
  for (const [key, item] of geoCache.entries()) {
    if (now > item.expiresAt) {
      geoCache.delete(key);
    }
  }
}

// Checks if an IP is loopback, private, or local
function isPrivateIp(ip) {
  if (!ip) return true;
  const clean = ip.replace(/^::ffff:/, "");
  return (
    clean === "127.0.0.1" ||
    clean === "::1" ||
    clean === "localhost" ||
    clean.startsWith("10.") ||
    clean.startsWith("192.168.") ||
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(clean)
  );
}

// Fetches geolocation from ip-api without an IP in the URL (queries public IP of host)
async function fetchDevLocation() {
  try {
    const res = await fetch("http://ip-api.com/json/?fields=status,message,country,city", {
      signal: AbortSignal.timeout(1000),
    });

    if (!res.ok) {
      logError("ip-api development HTTP failure", { status: res.status });
      return { city: null, country: null };
    }

    const data = await res.json();
    if (data.status !== "success") {
      logError("ip-api development lookup unsuccessful", { message: data.message });
      return { city: null, country: null };
    }

    return {
      city: data.city || null,
      country: data.country || null,
    };
  } catch (err) {
    logError("ip-api development request failed", err);
    return { city: null, country: null };
  }
}

// Resolves location in development mode, sharing in-flight and cached lookups
async function resolveDevelopmentLocation() {
  const cacheKey = "__dev_ip__";
  const now = Date.now();
  const cached = geoCache.get(cacheKey);

  if (cached && now < cached.expiresAt) {
    return cached.value;
  }

  // Share existing in-flight lookup if concurrent requests arrive at once
  if (pendingLookups.has(cacheKey)) {
    return await pendingLookups.get(cacheKey);
  }

  const lookupPromise = fetchDevLocation()
    .then((value) => {
      pruneCache();
      geoCache.set(cacheKey, { value, expiresAt: Date.now() + CACHE_TTL_MS });
      pendingLookups.delete(cacheKey);
      return value;
    })
    .catch(() => {
      pendingLookups.delete(cacheKey);
      return { city: null, country: null };
    });

  pendingLookups.set(cacheKey, lookupPromise);
  return await lookupPromise;
}

// Fetches geolocation from ip-api for a specific public IP
async function fetchProdLocation(cleanIp) {
  try {
    const res = await fetch(`http://ip-api.com/json/${cleanIp}?fields=status,message,country,city`, {
      signal: AbortSignal.timeout(1000),
    });

    if (!res.ok) {
      logError("ip-api production HTTP failure", { status: res.status });
      return { city: null, country: null };
    }

    const data = await res.json();
    if (data.status !== "success") {
      logError("ip-api production lookup unsuccessful", { message: data.message });
      return { city: null, country: null };
    }

    return {
      city: data.city || null,
      country: data.country || null,
    };
  } catch (err) {
    logError("ip-api production fallback failed", err);
    return { city: null, country: null };
  }
}

// Resolves location in production mode using Vercel edge headers or ip-api fallback
// Note: ip-api's free plan is for non-commercial use, allows about 45 requests per minute, and is HTTP only.
async function resolveProductionLocation(headerList) {
  // 1. First priority: Vercel edge geolocation headers
  const rawCity = headerList.get("x-vercel-ip-city");
  const countryCode = headerList.get("x-vercel-ip-country");

  let city = null;
  if (rawCity) {
    try {
      city = decodeURIComponent(rawCity);
    } catch {
      city = rawCity;
    }
  }

  let country = null;
  if (countryCode && countryCode !== "Unknown") {
    try {
      const displayNames = new Intl.DisplayNames(["en"], { type: "region" });
      country = displayNames.of(countryCode) || countryCode;
    } catch {
      country = countryCode;
    }
  }

  if (city && country) {
    return { city, country };
  }

  // 2. Second priority: Fall back to ip-api using forwarded visitor IP
  const forwardedFor = headerList.get("x-forwarded-for");
  const rawIp = forwardedFor
    ? forwardedFor.split(",")[0].trim()
    : headerList.get("x-real-ip") || "";

  const cleanIp = rawIp.replace(/^::ffff:/, "");

  if (!cleanIp || isPrivateIp(cleanIp)) {
    return {
      city: city || null,
      country: country || null,
    };
  }

  const now = Date.now();
  const cached = geoCache.get(cleanIp);
  if (cached && now < cached.expiresAt) {
    return {
      city: city || cached.value.city,
      country: country || cached.value.country,
    };
  }

  if (pendingLookups.has(cleanIp)) {
    const pendingVal = await pendingLookups.get(cleanIp);
    return {
      city: city || pendingVal.city,
      country: country || pendingVal.country,
    };
  }

  const lookupPromise = fetchProdLocation(cleanIp)
    .then((value) => {
      pruneCache();
      geoCache.set(cleanIp, { value, expiresAt: Date.now() + CACHE_TTL_MS });
      pendingLookups.delete(cleanIp);
      return value;
    })
    .catch(() => {
      pendingLookups.delete(cleanIp);
      return { city: null, country: null };
    });

  pendingLookups.set(cleanIp, lookupPromise);
  const result = await lookupPromise;

  return {
    city: city || result.city,
    country: country || result.country,
  };
}

// Resolves visitor city and country based on execution environment
export async function resolveGeoLocation(headerList) {
  if (IS_PROD) {
    return await resolveProductionLocation(headerList);
  }
  return await resolveDevelopmentLocation();
}
