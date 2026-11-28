import "server-only";

import { logError } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";

// Records a link click event directly in the database
export async function recordClick({ link_id, device = "desktop", city = null, country = null }) {
  const safeDevice = device || "desktop";
  const safeCity = city || null;
  const safeCountry = country || null;

  try {
    const supabase = await createClient();

    const { error: insertError } = await supabase
      .from("clicks")
      .insert({
        link_id,
        device: safeDevice,
        city: safeCity,
        country: safeCountry,
      });

    if (insertError) {
      logError("Click insert rejected by database", {
        code: insertError.code,
        message: insertError.message,
        details: insertError.details,
        hint: insertError.hint,
      }, { link_id });

      return { success: false, error: insertError };
    }

    return { success: true, error: null };
  } catch (err) {
    logError("recordClick crashed unexpectedly", {
      message: err?.message || String(err),
      name: err?.name,
    }, { link_id });

    return { success: false, error: err };
  }
}
