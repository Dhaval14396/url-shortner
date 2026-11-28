import { randomInt } from "node:crypto";

import "server-only";

import { isSlugReserved } from "@/constants";

import { requireUser } from "@/lib/data/auth";
import { toAppError } from "@/lib/errors";
import { logError } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";
import { validateDestinationUrl } from "@/lib/url";

// Generates a random alphanumeric short slug using a secure random source
export function generateRandomSlug(length = 6) {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i += 1) {
    result += chars.charAt(randomInt(chars.length));
  }
  return result;
}

// Creates a new shortened link for the authenticated user
export async function createLink({ title, original_link, slug }) {
  try {
    const { supabase, user, error: authError } = await requireUser();
    if (authError || !user) return { data: null, error: authError };

    // Validates destination URL protocol
    const urlCheck = validateDestinationUrl(original_link, process.env.NEXT_PUBLIC_APP_URL);
    if (!urlCheck.valid) {
      return {
        data: null,
        error: { code: "INVALID_INPUT", message: urlCheck.error || "Invalid destination URL." },
      };
    }

    // Normalizes slug or generates a random code
    let cleanSlug = (slug || "").trim().toLowerCase();
    if (cleanSlug) {
      if (isSlugReserved(cleanSlug)) {
        return {
          data: null,
          error: { code: "INVALID_INPUT", message: `The slug "/${cleanSlug}" is reserved. Please pick another.` },
        };
      }
      if (!/^[a-z0-9-_]+$/.test(cleanSlug)) {
        return {
          data: null,
          error: { code: "INVALID_INPUT", message: "Custom slugs may only contain lowercase letters, numbers, hyphens, and underscores." },
        };
      }
    } else {
      cleanSlug = generateRandomSlug(6);
    }

    const cleanTitle = (title || "").trim() || "Untitled Link";

    // Inserts link scoped to verified user id
    const { data, error } = await supabase
      .from("links")
      .insert({
        user_id: user.id,
        title: cleanTitle,
        original_link: original_link.trim(),
        slug: cleanSlug,
      })
      .select("id, slug")
      .single();

    if (error) {
      logError("createLink failed to insert row", error, { slug: cleanSlug });
      return { data: null, error: toAppError(error) };
    }

    return { data, error: null };
  } catch (err) {
    logError("createLink crashed unexpectedly", err);
    return { data: null, error: toAppError(err) };
  }
}

// Deletes a link owned by the authenticated user
export async function deleteLink(id) {
  try {
    const { supabase, user, error: authError } = await requireUser();
    if (authError || !user) return { data: null, error: authError };

    // Scopes delete query by id and user id
    const { data, error } = await supabase
      .from("links")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();

    if (error) {
      logError("deleteLink failed", error, { id });
      return { data: null, error: toAppError(error) };
    }

    if (!data) {
      return {
        data: null,
        error: { code: "NOT_FOUND", message: "Link not found or already deleted." },
      };
    }

    return { data, error: null };
  } catch (err) {
    logError("deleteLink crashed unexpectedly", err);
    return { data: null, error: toAppError(err) };
  }
}

// Retrieves all links owned by the signed-in user, newest first
export async function getUserLinks() {
  try {
    const { supabase, user, error: authError } = await requireUser();
    if (authError || !user) return { data: null, error: authError };

    // Selects required columns and embedded click count scoped to user id
    const { data, error } = await supabase
      .from("links")
      .select("id, created_at, title, original_link, slug, clicks(count)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      logError("getUserLinks failed", error);
      return { data: null, error: toAppError(error) };
    }

    const formattedLinks = (data || []).map((link) => ({
      ...link,
      clicks: link.clicks?.[0]?.count ?? 0,
    }));

    return { data: { links: formattedLinks }, error: null };
  } catch (err) {
    if (err?.digest === "DYNAMIC_SERVER_USAGE") throw err;
    logError("getUserLinks crashed", err);
    return { data: null, error: toAppError(err) };
  }
}

// Returns link count and total clicks scoped strictly to the signed-in user
export async function getUserStats() {
  try {
    const { supabase, user, error: authError } = await requireUser();
    if (authError || !user) return { data: null, error: authError };

    // Retrieves link IDs for current user
    const { data: userLinks, error: linksError } = await supabase
      .from("links")
      .select("id")
      .eq("user_id", user.id);

    if (linksError) {
      logError("getUserStats: failed to fetch user links", linksError);
      return { data: null, error: toAppError(linksError) };
    }

    const totalLinks = userLinks?.length || 0;
    if (totalLinks === 0) {
      return { data: { totalLinks: 0, totalClicks: 0 }, error: null };
    }

    const linkIds = userLinks.map((l) => l.id);

    // Counts clicks belonging only to the user's links
    const { count: totalClicks, error: clicksError } = await supabase
      .from("clicks")
      .select("id", { count: "exact", head: true })
      .in("link_id", linkIds);

    if (clicksError) {
      logError("getUserStats: failed to count clicks", clicksError);
      return { data: { totalLinks, totalClicks: 0 }, error: null };
    }

    return {
      data: {
        totalLinks,
        totalClicks: totalClicks || 0,
      },
      error: null,
    };
  } catch (err) {
    if (err?.digest === "DYNAMIC_SERVER_USAGE") throw err;
    logError("getUserStats crashed", err);
    return { data: null, error: toAppError(err) };
  }
}

// Looks up a public link by slug for redirection
export async function getLinkBySlug(slug) {
  try {
    const supabase = await createClient();
    const cleanSlug = (slug || "").trim().toLowerCase();

    const { data, error } = await supabase
      .from("links")
      .select("id, original_link, slug")
      .eq("slug", cleanSlug)
      .maybeSingle();

    if (error) {
      logError("getLinkBySlug query error", error, { slug: cleanSlug });
      return { data: null, error: toAppError(error) };
    }

    return { data, error: null };
  } catch (err) {
    logError("getLinkBySlug crashed", err);
    return { data: null, error: toAppError(err) };
  }
}

// Retrieves link details and click analytics for the owner
export async function getLinkDetails(linkIdOrSlug) {
  try {
    const { supabase, user, error: authError } = await requireUser();
    if (authError || !user) return { data: null, error: authError };

    const param = (linkIdOrSlug || "").trim();

    const query = supabase
      .from("links")
      .select("id, title, original_link, slug, created_at")
      .eq("user_id", user.id);

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(param);
    if (isUuid) {
      query.eq("id", param);
    } else {
      query.eq("slug", param.toLowerCase());
    }

    const { data: link, error: linkError } = await query.maybeSingle();

    if (linkError) {
      logError("getLinkDetails query failed", linkError, { param });
      return { data: null, error: toAppError(linkError) };
    }

    if (!link) {
      return {
        data: null,
        error: { code: "NOT_FOUND", message: "Link not found or access denied." },
      };
    }

    // Fetches clicks recorded for this link
    const { data: clicks, error: clicksError } = await supabase
      .from("clicks")
      .select("id, created_at, city, country, device")
      .eq("link_id", link.id)
      .order("created_at", { ascending: false });

    if (clicksError) {
      logError("getLinkDetails clicks fetch failed", clicksError, { linkId: link.id });
    }

    const safeClicks = clicks || [];

    return {
      data: {
        id: link.id,
        title: link.title,
        slug: link.slug,
        original_link: link.original_link,
        created_at: link.created_at,
        clicks: safeClicks.length,
        analytics: safeClicks,
      },
      error: null,
    };
  } catch (err) {
    if (err?.digest === "DYNAMIC_SERVER_USAGE") throw err;
    logError("getLinkDetails crashed", err);
    return { data: null, error: toAppError(err) };
  }
}
