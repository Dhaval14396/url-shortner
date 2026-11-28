# Architecture & System Design: Shortly

This document outlines the architecture, data flows, and design principles powering **Shortly**.

---

## 1. High-Level System Architecture

Shortly is built as a hybrid Next.js App Router application backed by Supabase (PostgreSQL + Auth + Storage).

```
                      +-----------------------------+
                      |   Visitor / Client Browser  |
                      +--------------+--------------+
                                     |
               +---------------------+---------------------+
               |                                           |
               v                                           v
    [ Public Redirect /:slug ]                  [ Interactive Dashboard UI ]
               |                                           |
               v                                           v
     Next.js Route Handler (GET/HEAD)             Next.js Client/Server Components
               |                                           |
       +-------+-------+                           +-------+-------+
       |               |                           |               |
       v               v                           v               v
 [ Query Link ]  [ Record Click ]             [ Server Actions ] [ Auth Middleware ]
       |         [ & Geo Lookup ]                  |               |
       +-------+-------+                           +-------+-------+
               |                                           |
               +---------------------+---------------------+
                                     |
                                     v
                        +-------------------------+
                        |  Supabase (PostgreSQL)  |
                        |   - public.links        |
                        |   - public.clicks       |
                        |   - auth.users          |
                        +-------------------------+
```

---

## 2. Core Flows

### 2.1 Short Link Creation Flow

1. **User Input:** Authenticated user submits a destination URL, title, and optional custom slug via `CreateLinkModal`.
2. **Client Validation:** React Hook Form validates syntax and protocol (`http:` / `https:` only).
3. **Server Action (`createLink`):**
   - Verifies active session via `requireUser()`.
   - Sanitizes and validates slug against reserved app paths (`RESERVED_SLUGS`).
   - Checks that destination does not loop back to Shortly domain.
   - Inserts row into `public.links` with verified `user_id: user.id`.
   - Returns `{ data: { id, slug }, error: null }`.
4. **Cache Invalidation:** Calls `revalidatePath("/dashboard")` to refresh the links listing without full page reloads.

### 2.2 Public Fast Redirect Flow (`/:slug`)

1. **Request Ingestion:** Visitor navigates to `https://shortly.app/my-slug`.
2. **Server-Side Lookup:** Route handler (`src/app/[slug]/route.js`) executes a lightweight `.maybeSingle()` query selecting only `id`, `original_link`, and `slug`.
3. **Real Visit Check & Click Recording:**
   - `HEAD` requests and browser prefetch/prerender requests (`sec-purpose`, `purpose`, `next-router-prefetch`, `x-moz`, `rsc`) are redirected without recording a click.
   - For real `GET` visits, `user-agent` is classified into `desktop`, `mobile`, or `tablet`, and `resolveGeoLocation` resolves `city` and `country` (Vercel edge headers first, with a 1-second `ip-api` fallback).
   - `recordClick` inserts one row into `public.clicks` (never storing raw IPs).
4. **HTTP 307 Redirect:** The server issues an HTTP 307 Temporary Redirect to `original_link` with `Cache-Control: no-store` and `X-Robots-Tag: noindex`. If no link is found or the URL is invalid, `notFound()` triggers the 404 page.

### 2.3 QR Code Generation & Scan Tracking

1. **Local Generation:** QR codes are generated entirely client-side using `qrcode` with dynamic imports. Zero third-party network APIs are involved.
2. **High-Contrast Standards:** Error correction level `M` (15% redundancy) with a guaranteed 4-module quiet zone and high-contrast color presets (>7:1 contrast on white).
3. **Scan Attribution:** QR targets append `?src=qr` to the short link so campaigns can distinguish physical scans from digital link shares.
4. **Export Formats:** Generates 1024×1024 high-DPI raster PNGs and standalone vector SVGs for print.

### 2.4 Username-Only Authentication Flow

1. **Internal Normalization:** Supabase Auth natively requires an email address. When a user registers with username `alice`, Shortly normalizes this to `alice@<AUTH_EMAIL_DOMAIN>` (e.g. `alice@internal.urlshortener.local`) while setting `user_metadata.username = "alice"`.
2. **Session Persistence:** Next.js Middleware (`src/middleware.js`) synchronizes auth tokens using `@supabase/ssr` cookies on every incoming request.
3. **Route Protection:** Unauthenticated requests to `/dashboard/:path*` are immediately redirected to `/login?redirectTo=<path>`. Logged-in users attempting to visit `/login` or `/signup` are automatically forwarded to `/dashboard`.

---

## 3. Standard Error Handling Pattern (`{ data, error }`)

All internal data layer methods and server actions strictly conform to the `{ data, error }` tuple pattern:

- **Success:**
  ```javascript
  { data: { id: "...", slug: "..." }, error: null }
  ```
- **Failure:**
  ```javascript
  {
    data: null,
    error: {
      code: "DUPLICATE",
      message: "That short link slug is already taken. Please choose another."
    }
  }
  ```

Raw Postgres error messages and column definitions are intercepted in `src/lib/errors.js` (`toAppError`) and never exposed to the client UI.

---

## 4. Folder Structure

```
src/
├─ app/
│  ├─ (marketing)/         public landing page
│  ├─ (auth)/              login and signup routes
│  ├─ (app)/dashboard/     protected dashboard and link analytics routes
│  ├─ [slug]/route.js      short link redirect handler (GET/HEAD)
│  └─ layout.js, error.jsx, global-error.jsx, not-found.jsx, robots.js, sitemap.js
├─ components/
│  ├─ analytics/           link overview, Recharts analytics, skeletons
│  ├─ auth/                shared auth form controls
│  ├─ common/              shared UI helpers (TruncatedTooltip)
│  ├─ home/                landing page hero form
│  ├─ layout/              header, user menu, footer
│  ├─ links/               links list, search, create/delete dialogs, skeletons
│  ├─ qr/                  QR code modal
│  └─ ui/                  shadcn/ui primitives
├─ constants/              reserved slugs, nav links, chart palette, marketing copy
├─ hooks/                  shared React hooks (useSlowNetwork)
├─ lib/
│  ├─ auth/                auth actions, constants, Zod schemas
│  ├─ data/                Supabase queries (links, clicks, auth)
│  ├─ supabase/            browser, server, and middleware clients
│  └─ actions.js, errors.js, geo.js, logger.js, qr.js, url.js, utils.js
└─ middleware.js           session refresh and /dashboard route guard
```
