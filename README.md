# EvalAI

**AI-Based Automated Handwritten Answer Sheet Evaluation and Examination Result Management System**

This repository contains the project foundation built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Bun**, **MySQL** (environment & lazy pool setup), and **PWA** support.

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) `>= 1.2`
- MySQL `>= 8.0` (optional for running the foundation; required for future data features)

### Setup

1. Install dependencies:

   ```bash
   bun install
   ```

2. Configure environment variables:

   ```bash
   cp .env.example .env.local
   ```

   Update `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` (or `DATABASE_URL`) when connecting a MySQL database.

3. Start the development server:

   ```bash
   bun run dev
   ```

4. Build and run in production mode:

   ```bash
   bun run build
   bun start
   ```

### Useful Scripts

- `bun run dev` — Start Next.js development server
- `bun run build` — Build for production
- `bun start` — Run production server
- `bun run lint` — Run ESLint checks
- `bunx tsc --noEmit` — Run TypeScript type checking

## Health Check

`GET /api/health` returns application metadata and whether MySQL environment variables are configured (without exposing secrets or opening a live connection).

## Folder Structure

```text
public/
  icons/          PWA install icons (192x192, 512x512, maskable, apple-touch-icon)
  sw.js           Service worker for shell caching and offline fallback
src/
  app/
    (dashboard)/  Dashboard route group (responsive shell, loading, error, home)
    api/health/   Health diagnostics route handler
    offline/      PWA offline fallback page
    error.tsx     Root error boundary
    global-error.tsx Root layout fallback error boundary
    layout.tsx    Root layout, fonts, metadata, viewport, and SW registration
    loading.tsx   Root loading skeleton
    manifest.ts   Dynamic Web App Manifest
    not-found.tsx Branded 404 page
  components/
    layout/       AppShell, Sidebar, Topbar, PageHeader
    pwa/          Service worker registration component
    ui/           Reusable primitives (Badge, Button, Card, EmptyState, Input, Skeleton, StatCard)
  config/
    env.ts        Zod-validated server/public environment helpers
    navigation.ts Centralized sidebar navigation config
    site.ts       Branding, metadata, and theme constants
  hooks/
    use-online-status.ts Client hook for network connectivity status
  lib/
    db.ts         Lazy MySQL singleton pool helper (mysql2/promise)
    utils.ts      Tailwind class merging helper (`cn`)
  types/
    database.ts   Foundation TypeScript types for future MySQL schema
    index.ts      Shared type exports
```
