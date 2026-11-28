"use client";

import { useEffect, useRef, useState, useTransition } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ChevronDown, Home, LayoutDashboard, Loader2, LogIn, LogOut, User, UserPlus } from "lucide-react";
import { toast } from "sonner";

import { APP_LINKS } from "@/constants";

import { Button } from "@/components/ui/button";

import { signOutUser } from "@/lib/auth/actions";

export default function UserMenu({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const menuRef = useRef(null);
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);

  // Resets dropdown state immediately during render on route change
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
  }

  // Close menu on Escape key press
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  // Close menu on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      toast.error("You're offline. Check your connection and try again.");
      return;
    }

    startTransition(async () => {
      try {
        const result = await signOutUser();
        if (result?.error) {
          toast.error(result.error.message);
        } else {
          setMenuOpen(false);
          onLogout?.();
        }
      } catch (err) {
        if (err?.digest?.startsWith("NEXT_REDIRECT")) {
          setMenuOpen(false);
          onLogout?.();
          return;
        }
        toast.error("You're offline. Check your connection and try again.");
      }
    });
  };

  // Logged-out state: compact Log in and Sign up buttons that fit at 320px
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Button
          asChild
          variant="secondary"
          size="sm"
          className="min-h-[44px] px-3 sm:px-4 text-[13px] font-bold"
        >
          <Link href="/login">
            <LogIn className="size-4 mr-1 sm:mr-1.5 shrink-0" />
            <span>Log in</span>
          </Link>
        </Button>
        <Button
          asChild
          variant="default"
          size="sm"
          className="min-h-[44px] px-3 sm:px-4 text-[13px] font-bold"
        >
          <Link href="/signup">
            <UserPlus className="size-4 mr-1 sm:mr-1.5 shrink-0" />
            <span>Sign up</span>
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="relative" ref={menuRef}>
      {/* User Badge Trigger */}
      <button
        type="button"
        onClick={() => setMenuOpen(!menuOpen)}
        className="flex items-center gap-2 py-1.5 px-3 sm:px-4 rounded-2xl bg-white border-2 border-swan hover:border-duo-blue shadow-duo-card-sm transition-all cursor-pointer min-h-[44px]"
        aria-expanded={menuOpen}
        aria-haspopup="true"
        aria-label="User navigation menu"
      >
        <div className="size-8 rounded-xl bg-duo-tint-info-bg border-2 border-duo-tint-info-border flex items-center justify-center text-duo-blue shrink-0">
          <User className="size-4" strokeWidth={2.5} aria-hidden="true" />
        </div>
        <span className="text-sm font-black text-eel truncate max-w-[100px] sm:max-w-[160px]">
          @{user.username}
        </span>
        <ChevronDown
          className={`size-4 text-wolf transition-transform duration-200 ${
            menuOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {menuOpen && (
        <div
          role="menu"
          aria-label="User navigation options"
          className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-2rem)] rounded-2xl border-2 border-swan bg-white p-2 shadow-xl z-50 animate-in fade-in-0 zoom-in-95 space-y-1"
        >
          {/* 1. Signed in as @username */}
          <div className="px-3 py-2 border-b-2 border-swan/60">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-wolf">
              Signed in as
            </p>
            <p className="text-sm font-black text-eel truncate">
              @{user.username}
            </p>
          </div>

          {/* 2. App links: Home and Dashboard */}
          <div className="py-1 space-y-1">
            {APP_LINKS.map((item) => {
              const isHome = item.href === "/";
              const isDashboard = item.href === "/dashboard";
              const isActive = isHome
                ? pathname === "/"
                : isDashboard
                ? pathname === "/dashboard" || pathname.startsWith("/dashboard/")
                : pathname === item.href;

              const Icon = isHome ? Home : LayoutDashboard;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm min-h-[44px] transition-all duration-150 ${
                    isActive
                      ? "bg-duo-tint-info-bg border-2 border-duo-tint-info-border text-duo-blue font-black shadow-duo-info"
                      : "border-2 border-transparent text-eel hover:bg-polar hover:text-duo-blue font-bold"
                  }`}
                  role="menuitem"
                >
                  <Icon className="size-4 shrink-0 text-duo-blue" strokeWidth={2.5} aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* 3. Divider */}
          <div className="pt-1 border-t-2 border-swan/60">
            {/* 4. Log out */}
            <button
              type="button"
              onClick={handleLogout}
              disabled={isPending}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-bold text-duo-red hover:bg-duo-tint-error-bg transition-colors cursor-pointer min-h-[44px] disabled:opacity-70 disabled:cursor-not-allowed"
              role="menuitem"
            >
              {isPending ? (
                <Loader2 className="size-4 text-duo-red animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="size-4 text-duo-red" aria-hidden="true" />
              )}
              <span>{isPending ? "Logging out" : "Log Out"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
