# Contributing to Shortly

Thank you for your interest in contributing to **Shortly**! This guide outlines how to set up the project locally, our coding standards, and how to submit pull requests.

---

## 1. Prerequisites

- **Node.js**: `v20.x` or higher
- **Package Manager**: `npm`
- **Supabase Account**: A free Supabase project for local database & auth testing

---

## 2. Local Development Setup

1. **Fork and clone the repository:**

   ```bash
   git clone https://github.com/<your-username>/url-shortner.git
   cd url-shortner
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure environment variables:**

   ```bash
   cp .env.example .env.local
   ```

   Fill in your Supabase project URL and anon public key in `.env.local`.

4. **Start the local development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 3. Code Standards & Architecture Guidelines

- **Language:** Plain ECMAScript (JavaScript / JSX). Do not introduce TypeScript (`.ts` / `.tsx`).
- **Styling:** Tailwind CSS v4 following the tokens and rules in `docs/design-system.md` (Nunito typography, 2px borders, 16px radius, chunky 3D buttons).
- **Data Layer:** Keep Supabase queries isolated within `src/lib/data/*`. Use `requireUser()` for authenticated routes.
- **Error Handling:** Every server action and data function must return `{ data, error: { code, message } }`. Never leak raw database errors.
- **Components:** Server Components by default; `"use client"` pushed as far down the tree as possible. Keep components modular and under ~150 lines.

---

## 4. Quality Checks Before Submitting a PR

Before opening a pull request, ensure linting and production builds pass with zero warnings:

```bash
# Run ESLint validation
npm run lint

# Run production build validation
npm run build
```

---

## 5. Commit & Pull Request Guidelines

- Use conventional commits format:
  - `feat: add custom domain validation`
  - `fix: resolve mobile menu tab focus trap`
  - `docs: update deployment troubleshooting guide`
- Keep pull requests focused on a single feature or bug fix.
- Provide a clear PR description with before/after screenshots for any visual changes.
