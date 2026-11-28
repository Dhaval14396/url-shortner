import HeaderClient from "@/components/layout/header-client";

import { createClient } from "@/lib/supabase/server";

// Resolves session state on the server to avoid layout shift
export default async function Header() {
  let initialUser = null;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      initialUser = {
        id: user.id,
        username:
          user.user_metadata?.username ||
          user.email?.split("@")[0] ||
          "User",
      };
    }
  } catch {
    // Graceful fallback to unauthenticated
    initialUser = null;
  }

  return <HeaderClient initialUser={initialUser} />;
}
