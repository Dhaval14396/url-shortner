<div align="center">

# shortly.

**An open-source, playful URL shortener with real-time analytics and high-DPI QR codes.**

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-15.3-black?logo=next.js)](https://nextjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20DB-3ECF8E?logo=supabase)](https://supabase.com/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](./CONTRIBUTING.md)

[Live Demo](https://<your-demo-domain>.vercel.app) • [GitHub Repository](https://github.com/<your-username>/url-shortner) • [Architecture Guide](./ARCHITECTURE.md)

</div>

---

## Hero Preview

```
+-----------------------------------------------------------------------+
|  shortly.                                            [ DASHBOARD ]    |
|                                                                       |
|   Shorten URLs. Track Clicks. In Seconds.                               |
|   [ https://example.com/very-long-url...         ] [ SHORTEN -> ]     |
|                                                                       |
|   +-----------------------+     +----------------------------------+  |
|   | /yt  1,280 clicks     |     |  Clicks by Location (Bar Chart)  |  |
|   | /bio   642 clicks     |     |  Clicks by Device (Pie Chart)    |  |
|   +-----------------------+     +----------------------------------+  |
+-----------------------------------------------------------------------+
```

_(Screenshot placeholder: `docs/screenshots/hero-preview.png`)_

---

## Table of Contents

- [About](#about)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Screenshots](#screenshots)
- [Quick Start](#quick-start)
- [Supabase Setup Guide](#supabase-setup-guide)
- [Environment Variables](#environment-variables)
- [Usage Walkthrough](#usage-walkthrough)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [How It Works & Privacy](#how-it-works--privacy)
- [Deployment](#deployment)
- [Troubleshooting & FAQ](#troubleshooting--faq)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Acknowledgments](#acknowledgments)
- [Author & Contact](#author--contact)

---

## About

Shortly is an open-source, high-performance link management platform designed with tactile, chunky UI inspired by gamified language-learning design systems. It enables creators, developers, and businesses to generate lightweight short links, download crisp print-ready vector and raster QR codes, and view privacy-friendly real-time traffic statistics without commercial bloat or tracking creep.

---

## Features

| Feature                       | User Benefit                                                                                       |
| :---------------------------- | :------------------------------------------------------------------------------------------------- |
| **Instant Short Links**       | Transform cumbersome URLs into clean, memorizable links with automatic or custom slugs.            |
| **Real-Time Click Analytics** | Track total visits, geographic distribution, and device types (desktop, mobile, tablet) instantly. |
| **High-DPI QR Codes**         | Export 1024×1024 PNGs and standalone vector SVGs featuring scannable high-contrast colorways.      |
| **Username-Only Auth**        | Fast signup and login with username and password, with no email verification needed.               |
| **Personal Workspace**        | Authenticated dashboard keeping links and metrics strictly scoped to each user.                    |
| **Non-Blocking Redirection**  | Instant HTTP 307 redirects powered by Next.js Server Components with background click tracking.    |
| **Accessible & Responsive**   | WCAG 2.1 AA compliant tactile interface optimized across 320px to 1536px viewport widths.          |

## Tech Stack

| Technology                  | Role                                                                          |
| :-------------------------- | :---------------------------------------------------------------------------- |
| **Next.js 15 (App Router)** | Framework for hybrid Server/Client components, middleware, and fast redirects |
| **React 19**                | Modern UI rendering library                                                   |
| **Tailwind CSS v4**         | Token-driven styling based on the Duolingo tactile design system              |
| **shadcn/ui & Radix UI**    | Accessible, headless primitives (dialogs, tooltips, alert dialogs)            |
| **Supabase**                | Managed PostgreSQL database, session management, and Row Level Security (RLS) |
| **Recharts**                | Responsive analytics data visualizations (bar and pie charts)                 |
| **React Hook Form + Zod**   | Type-safe client and server input validation                                  |
| **qrcode**                  | Zero-latency client-side vector and raster QR code generator                  |

---

## Screenshots

|                      Dashboard Overview                      |                        Link Analytics                        |
| :----------------------------------------------------------: | :----------------------------------------------------------: |
| _(Screenshot placeholder: `docs/screenshots/dashboard.png`)_ | _(Screenshot placeholder: `docs/screenshots/analytics.png`)_ |

|                   QR Code Generator Modal                   |                     Mobile Navigation                     |
| :---------------------------------------------------------: | :-------------------------------------------------------: |
| _(Screenshot placeholder: `docs/screenshots/qr-modal.png`)_ | _(Screenshot placeholder: `docs/screenshots/mobile.png`)_ |

---

## Quick Start

### Prerequisites

- **Node.js**: `v20.x` or higher
- **Package Manager**: `npm`
- **Supabase Account**: A free Supabase project

### Installation Steps

1. **Clone the repository:**

   ```bash
   git clone https://github.com/<your-username>/url-shortner.git
   cd url-shortner
   ```

2. **Install project dependencies:**

   ```bash
   npm install
   ```

3. **Set up local environment variables:**

   ```bash
   cp .env.example .env.local
   ```

   Open `.env.local` and provide your Supabase URL and anon public key.

4. **Start the local development server:**

   ```bash
   npm run dev
   ```

5. **Open in browser:**
   Navigate to [http://localhost:3000](http://localhost:3000) to see Shortly running locally.

---

## Supabase Setup Guide

Follow these steps to configure your own Supabase project:

1. **Create a Supabase Project:**
   Sign in to [supabase.com](https://supabase.com) and create a new project.

2. **Retrieve API Keys:**
   Navigate to **Project Settings** &rarr; **API** and copy:
   - **Project URL** &rarr; `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public key** &rarr; `NEXT_PUBLIC_SUPABASE_ANON_KEY`

3. **Disable Email Confirmation (Required for Username Login):**
   - Go to **Authentication** &rarr; **Providers** &rarr; **Email**.
   - Toggle **"Confirm email"** to **OFF**.
   - Click **Save**.

4. **Database Schema & RLS Setup:**
   Open the **SQL Editor** in your Supabase dashboard and execute the SQL block below:

<details>
<summary><strong>Click to expand Database Schema & RLS Policies SQL</strong></summary>

```sql
-- 1. Create links table
CREATE TABLE IF NOT EXISTS public.links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  original_link TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Create clicks table
CREATE TABLE IF NOT EXISTS public.clicks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  link_id UUID REFERENCES public.links(id) ON DELETE CASCADE,
  device TEXT DEFAULT 'desktop',
  city TEXT DEFAULT 'Unknown',
  country TEXT DEFAULT 'Unknown',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_links_user_id ON public.links(user_id);
CREATE INDEX IF NOT EXISTS idx_links_slug ON public.links(slug);
CREATE INDEX IF NOT EXISTS idx_clicks_link_id ON public.clicks(link_id);
CREATE INDEX IF NOT EXISTS idx_clicks_created_at ON public.clicks(created_at DESC);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clicks ENABLE ROW LEVEL SECURITY;

-- 5. Links Policies
-- Public can resolve links for fast redirection
DROP POLICY IF EXISTS "Public can view links for redirection" ON public.links;
CREATE POLICY "Public can view links for redirection"
  ON public.links FOR SELECT USING (true);

-- Authenticated users view only their own links
DROP POLICY IF EXISTS "Users can view their own links" ON public.links;
CREATE POLICY "Users can view their own links"
  ON public.links FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Authenticated users insert their own links
DROP POLICY IF EXISTS "Users can insert their own links" ON public.links;
CREATE POLICY "Users can insert their own links"
  ON public.links FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Authenticated users update their own links
DROP POLICY IF EXISTS "Users can update their own links" ON public.links;
CREATE POLICY "Users can update their own links"
  ON public.links FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

-- Authenticated users delete their own links
DROP POLICY IF EXISTS "Users can delete their own links" ON public.links;
CREATE POLICY "Users can delete their own links"
  ON public.links FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- 6. Clicks Policies
-- Anyone can record a click via the redirect route
DROP POLICY IF EXISTS "Allow anonymous click recording" ON public.clicks;
CREATE POLICY "Allow anonymous click recording"
  ON public.clicks FOR INSERT WITH CHECK (true);

-- Authenticated users can view clicks for their own links
DROP POLICY IF EXISTS "Users can view clicks on their links" ON public.clicks;
CREATE POLICY "Users can view clicks on their links"
  ON public.clicks FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.links
      WHERE public.links.id = public.clicks.link_id
      AND public.links.user_id = auth.uid()
    )
  );
```

</details>

---

## Environment Variables

| Variable                        | Required | Description                                           | Example / Default                                  |
| :------------------------------ | :------: | :---------------------------------------------------- | :------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | **Yes**  | Your Supabase project API URL                         | `https://xyzproject.supabase.co`                   |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Yes**  | Public anonymous API key for Supabase                 | `eyJhbGciOi...`                                    |
| `NEXT_PUBLIC_APP_URL`           | **Yes**  | Root URL used for QR code generation and short links  | `https://shortly.app` (or `http://localhost:3000`) |
| `NEXT_PUBLIC_AUTH_EMAIL_DOMAIN` |    No    | Internal placeholder domain for username auth mapping | `shortly.internal`                                 |

> **Warning:** Do not change `NEXT_PUBLIC_AUTH_EMAIL_DOMAIN` after user accounts have been created, as existing users are mapped internally using this domain.

---

## Usage Walkthrough

1. **Sign Up:** Navigate to `/signup` and pick a unique username (3 to 20 characters) and a password (8+ characters).
1. **Shorten a Link:** On your Dashboard, paste any destination URL (e.g. `https://myblog.com/posts/hello-world`). Optionally supply a custom slug (e.g. `hello`).
1. **Copy & Share:** Click the tactile copy button to grab `http://localhost:3000/hello` or share the generated QR code.
1. **Download QR Code:** Click the QR button on any link card. Select a palette preset (Black, Forest Green, Deep Blue, Deep Purple) and export a 1024px PNG or vector SVG.
1. **View Analytics:** Click **View Analytics** to inspect real-time click volume, geographic country/city breakdowns, and device distribution charts.

---

## Available Scripts

| Script  | Command         | Purpose                                                |
| :------ | :-------------- | :----------------------------------------------------- |
| `dev`   | `npm run dev`   | Runs the Next.js development server with Turbopack     |
| `build` | `npm run build` | Compiles an optimized production build                 |
| `start` | `npm run start` | Boots the compiled Next.js production server           |
| `lint`  | `npm run lint`  | Runs ESLint across all source JavaScript and JSX files |

---

## Project Structure

```
url-shortner/
├── ARCHITECTURE.md            # Detailed request flows and design patterns
├── CONTRIBUTING.md            # Contribution guidelines and code standards
├── public/                    # Static illustrations and public assets
├── src/
│   ├── app/                   # Next.js App Router routes & layouts
│   │   ├── (marketing)/       # Public landing page
│   │   ├── (auth)/            # Login and signup routes
│   │   ├── (app)/dashboard/   # Protected dashboard & analytics routes
│   │   ├── [slug]/            # Fast server redirect route handler (GET/HEAD)
│   │   ├── error.jsx          # Root error boundary
│   │   ├── global-error.jsx   # Top-level HTML error boundary
│   │   ├── layout.js          # Root layout shell with Nunito font & headers
│   │   ├── not-found.jsx      # Duolingo-styled 404 handler
│   │   ├── robots.js          # Search crawler rules
│   │   └── sitemap.js         # Public sitemap generator
│   ├── components/            # Reusable UI components
│   │   ├── analytics/         # Link overview cards, Recharts, skeletons
│   │   ├── auth/              # Shared auth form controls (PasswordInput)
│   │   ├── common/            # Shared UI helpers (TruncatedTooltip)
│   │   ├── home/              # Hero URL creation form
│   │   ├── layout/            # Auth-aware Header, UserMenu, and Footer
│   │   ├── links/             # Link listing, search, create/delete modals
│   │   ├── qr/                # QR code generator modal
│   │   └── ui/                # shadcn/ui tactile primitives
│   ├── constants/             # Reserved slugs, chart palette, navigation items
│   ├── hooks/                 # Shared React hooks (useSlowNetwork)
│   ├── lib/                   # Shared utilities & data access layer
│   │   ├── auth/              # Server auth actions, validation & mapping
│   │   ├── data/              # Isolated Supabase query layer (links, clicks, auth)
│   │   ├── supabase/          # Supabase client, server, and middleware helpers
│   │   ├── actions.js         # Server actions for link mutations
│   │   ├── errors.js          # Safe error translation utility
│   │   ├── geo.js             # City and country resolution (Vercel headers + ip-api)
│   │   ├── logger.js          # Structured privacy-respecting logger
│   │   ├── qr.js              # Client-side QR code generator engine
│   │   ├── url.js             # Shared URL protocol and loop validators
│   │   └── utils.js           # Formatting and chart data helpers
│   └── middleware.js          # Session token sync & route protection
├── .env.example               # Template environment variables
├── next.config.mjs            # Next.js config with HTTP security headers
└── package.json               # Dependencies and build scripts
```

---

## How It Works & Privacy

- **Fast Redirection:** When a visitor opens `/:slug`, Shortly looks up the destination in Postgres and issues an HTTP 307 redirect with `Cache-Control: no-store` and `X-Robots-Tag: noindex`.
- **Privacy-First Click Tracking:** Real `GET` visits (excluding `HEAD` and browser prefetch/prerender requests) record one row in `clicks`. Shortly **never stores raw IP addresses**. It saves only `device` (`desktop`, `mobile`, `tablet`) and approximate `city` / `country` resolved from Vercel headers or the ip-api fallback (note: ip-api's free tier is for non-commercial use only).
- See [`ARCHITECTURE.md`](./ARCHITECTURE.md) for architecture details and data flows.

---

## Deployment

### Deploying to Vercel

1. Push your code to a GitHub repository:
   ```bash
   git push origin main
   ```
2. Import the project into [Vercel](https://vercel.com).
3. Set the following Environment Variables in the Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL` (set to your custom domain or `https://<your-project>.vercel.app`)
   - `NEXT_PUBLIC_AUTH_EMAIL_DOMAIN` (set to your internal auth domain)
4. In your **Supabase Dashboard**, navigate to **Authentication** &rarr; **URL Configuration** and add your production domain to the **Redirect URLs** list.

---

## Troubleshooting & FAQ

- **Q: Signups fail or users cannot log in without email confirmation.**  
  _A:_ In your Supabase Dashboard under **Authentication** &rarr; **Providers** &rarr; **Email**, make sure **"Confirm email"** is toggled to **OFF**. Because Shortly uses username authentication with internal email mapping, no confirmation emails can be received.
- **Q: QR codes point to `localhost:3000` in production.**  
  _A:_ Make sure `NEXT_PUBLIC_APP_URL` is set to your live production domain in your hosting environment variables.
- **Q: Changes to `.env.local` are not taking effect.**  
  _A:_ Next.js caches environment variables at startup. Stop the dev server (`Ctrl + C`) and restart it with `npm run dev`.

---

## Roadmap

- [ ] Google OAuth 2.0 social login support
- [ ] Custom domain mapping for links
- [ ] Link expiration and max click thresholds
- [ ] Password-protected short links
- [ ] CSV / JSON bulk link export

---

## Contributing

Contributions are welcome! Please read our [Contributing Guide](./CONTRIBUTING.md) for local development setup, code standards, and PR workflows.

---

## License

This project is licensed under the **MIT License** _(placeholder: please confirm license choice)_. See [LICENSE](./LICENSE) for details.

---

## Acknowledgments

- Design aesthetics inspired by the playful, tactile gamification of **Duolingo** (Shortly is independent and not affiliated with or endorsed by Duolingo).
- Component primitives powered by [shadcn/ui](https://ui.shadcn.com) and [Radix UI](https://www.radix-ui.com/).
- Icons by [Lucide Icons](https://lucide.dev/).
- Charts powered by [Recharts](https://recharts.org/).

---

## Author & Contact

Maintained by **<your-name>** ([@your-handle](https://github.com/<your-username>)).  
Got questions or suggestions? Open an [issue](https://github.com/<your-username>/url-shortner/issues) or reach out via `<your-email>`.
