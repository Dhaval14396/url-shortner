"use client";

import { useEffect, useState } from "react";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { Link2 } from "lucide-react";

import UserMenu from "@/components/layout/user-menu";

import { createClient } from "@/lib/supabase/client";

// Navigation header with brand logo and authentication action menu
export default function HeaderClient({ initialUser }) {
  const [user, setUser] = useState(initialUser);
  const [prevInitialUser, setPrevInitialUser] = useState(initialUser);
  const pathname = usePathname();
  const router = useRouter();

  // Syncs client state when server-resolved user changes
  if (initialUser !== prevInitialUser) {
    setPrevInitialUser(initialUser);
    setUser(initialUser);
  }

  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          username:
            session.user.user_metadata?.username ||
            session.user.email?.split("@")[0] ||
            "User",
        });
      } else {
        setUser(null);
        if (pathname.startsWith("/dashboard")) {
          router.push(`/login?redirectTo=${encodeURIComponent(pathname)}&expired=true`);
        }
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, [pathname, router]);

  const logoHref = user ? "/dashboard" : "/";
  const logoAriaLabel = user ? "Shortly dashboard" : "Shortly home";

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-swan bg-white/95 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
        {/* Brand Logo with accessible name and responsive text display */}
        <Link
          href={logoHref}
          aria-label={logoAriaLabel}
          className="flex items-center gap-2 group transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue rounded-2xl min-h-[44px] min-w-[44px]"
        >
          <div className="size-11 rounded-2xl bg-duo-green flex items-center justify-center text-white shadow-duo-green-sm shrink-0">
            <Link2 className="size-6" strokeWidth={2.5} aria-hidden="true" />
          </div>
          <span className="hidden min-[400px]:inline text-2xl font-black tracking-tight text-eel lowercase font-sans">
            shortly<span className="text-duo-green">.</span>
          </span>
        </Link>

        {/* Right Action: User Menu when logged in, or compact Log in / Sign up buttons when logged out */}
        <div className="flex items-center gap-2">
          <UserMenu
            key={user?.id || "guest"}
            user={user}
            onLogout={() => setUser(null)}
          />
        </div>
      </div>
    </header>
  );
}
