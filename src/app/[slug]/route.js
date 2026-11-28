import { notFound } from "next/navigation";
import { NextResponse } from "next/server";

import { recordClick } from "@/lib/data/clicks";
import { getLinkBySlug } from "@/lib/data/links";
import { resolveGeoLocation } from "@/lib/geo";
import { logError } from "@/lib/logger";
import { isValidDestination } from "@/lib/url";

export const dynamic = "force-dynamic";

// Classifies visitor user-agent into mobile, tablet, or desktop
function parseDeviceType(userAgent = "") {
  const ua = userAgent.toLowerCase();
  if (/tablet|ipad|playbook|silk/i.test(ua)) return "tablet";
  if (/mobile|android|iphone|ipod|blackberry|opera mini|iemobile/i.test(ua)) return "mobile";
  return "desktop";
}

// Determines if incoming request is a real user visit rather than prefetch or prerender
function isRealVisit(request) {
  const headers = request.headers;
  const secPurpose = (headers.get("sec-purpose") || "").toLowerCase();
  if (secPurpose.includes("prefetch") || secPurpose.includes("prerender")) return false;

  const purpose = (headers.get("purpose") || "").toLowerCase();
  if (purpose === "prefetch") return false;

  if (headers.get("next-router-prefetch") === "1") return false;

  const xMoz = (headers.get("x-moz") || "").toLowerCase();
  if (xMoz === "prefetch") return false;

  if (headers.has("rsc")) return false;

  return true;
}

// Handles short URL redirection and tracks click analytics for real visits
export async function GET(request, { params }) {
  const { slug } = await params;
  const cleanSlug = (slug || "").trim().toLowerCase();

  const { data: link, error } = await getLinkBySlug(cleanSlug);

  if (error) {
    logError("Redirect lookup failed", error, { slug: cleanSlug });
    notFound();
  }

  if (!link || !link.original_link || !isValidDestination(link.original_link)) {
    notFound();
  }

  if (isRealVisit(request)) {
    const userAgent = request.headers.get("user-agent") || "";
    const device = parseDeviceType(userAgent);

    let location = { city: null, country: null };
    try {
      location = await resolveGeoLocation(request.headers);
    } catch (geoErr) {
      logError("Location resolution error", geoErr, { slug: cleanSlug });
    }

    try {
      await recordClick({
        link_id: link.id,
        device,
        city: location?.city || null,
        country: location?.country || null,
      });
    } catch (trackErr) {
      logError("Click tracking execution error", trackErr, { slug: cleanSlug, linkId: link.id });
    }
  }

  const response = NextResponse.redirect(link.original_link, 307);
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  response.headers.set("X-Robots-Tag", "noindex");
  return response;
}

// Handles HEAD requests by redirecting without recording clicks
export async function HEAD(request, { params }) {
  const { slug } = await params;
  const cleanSlug = (slug || "").trim().toLowerCase();

  const { data: link, error } = await getLinkBySlug(cleanSlug);

  if (error || !link || !link.original_link || !isValidDestination(link.original_link)) {
    notFound();
  }

  const response = NextResponse.redirect(link.original_link, 307);
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  response.headers.set("X-Robots-Tag", "noindex");
  return response;
}
