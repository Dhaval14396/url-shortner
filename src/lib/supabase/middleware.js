import { NextResponse } from "next/server";

import { createServerClient } from "@supabase/ssr";

import { validateRedirectTo } from "@/lib/auth/constants";

export async function updateSession(request) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-request-method", request.method);
  requestHeaders.set("x-request-id", crypto.randomUUID());

  let supabaseResponse = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({
          request: {
            headers: requestHeaders,
          },
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // IMPORTANT: Avoid using getSession() for server-side auth decisions.
  // getUser() validates the token against the Supabase Auth server.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // 1. Protected routes: /dashboard and its sub-paths
  const isProtectedRoute = pathname.startsWith("/dashboard");
  if (isProtectedRoute && !user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    loginUrl.searchParams.set("expired", "true");
    return NextResponse.redirect(loginUrl);
  }

  // 2. Auth routes: /login and /signup (redirect to dashboard or redirectTo if already logged in)
  const isAuthRoute = pathname === "/login" || pathname === "/signup";
  if (isAuthRoute && user) {
    const rawRedirect = request.nextUrl.searchParams.get("redirectTo");
    const safeRedirect = validateRedirectTo(rawRedirect);
    return NextResponse.redirect(new URL(safeRedirect, request.url));
  }

  // 3. Short link visits: prevent caching so every visit reaches the redirect handler
  if (!isProtectedRoute && !isAuthRoute && !pathname.startsWith("/api") && !pathname.startsWith("/_next")) {
    supabaseResponse.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  }

  return supabaseResponse;
}
