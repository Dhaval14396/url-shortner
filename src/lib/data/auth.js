import "server-only";

import { toAppError } from "@/lib/errors";
import { logWarn } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";

// Verifies server-side authentication session and returns user or error
export async function requireUser() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        supabase,
        user: null,
        error: {
          code: "UNAUTHENTICATED",
          message: "Please sign in to continue.",
        },
      };
    }

    return { supabase, user, error: null };
  } catch (err) {
    if (err?.digest === "DYNAMIC_SERVER_USAGE") throw err;
    logWarn("requireUser failed unexpectedly", { error: err });
    return {
      supabase: null,
      user: null,
      error: toAppError(err, "Authentication check failed."),
    };
  }
}
