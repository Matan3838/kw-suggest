# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Keyword trends dashboard (ExplodingTopics-style) that scrapes Google Autocomplete suggestions, categorizes them, stores in Supabase, and displays trends. Currently targeting Hebrew keywords with multi-language support designed in.

## Commands

```bash
pnpm dev                          # Start Next.js dev server (Turbopack)
pnpm build                        # Production build
pnpm lint                         # ESLint
npx tsc --noEmit                  # Type check

pnpm db:push                      # Push Drizzle schema to Supabase
pnpm db:generate                  # Generate migration files
pnpm db:studio                    # Open Drizzle Studio

pnpm tsx scripts/seed.ts          # Seed DB (languages, categories, question types, Hebrew keywords)
pnpm scrape                       # Run Google Autocomplete scraper (alias for tsx scripts/scrape.ts)
pnpm scrape -- en                 # Scrape for a specific language
pnpm fetch-volumes                # Fetch Google Ads search volumes
pnpm tsx scripts/get-refresh-token.ts  # OAuth flow to get Google Ads refresh token
```

## Architecture

### Data Flow

```
Google Autocomplete API → Scraper Pipeline → Supabase (PostgreSQL) → Next.js Dashboard
Google Ads Keyword Planner → Volume Fetcher → Supabase (updates snapshots)
```

### Database Design (Drizzle ORM)

Schema defined in `src/lib/db/schema.ts`. Two core tables enable trend analysis:

- **`suggestions`** — canonical keyword records, unique per (keyword_text, language)
- **`suggestion_snapshots`** — daily observations (position in autocomplete, search volume), unique per (suggestion_id, captured_at)

Supporting tables: `languages` (with RTL/LTR direction), `seed_keywords`, `categories`, `question_types` (with language-specific patterns as JSONB), `scrape_runs` (operational logging).

### DB Client (`src/lib/db/client.ts`)

Uses a lazy-initialized Proxy pattern so that `dotenv` can load `.env.local` before the Postgres connection is established. Scripts must call `dotenv.config({ path: '.env.local' })` before importing DB modules.

### Scraping Pipeline (`src/lib/scraper/`)

- **`fetch-suggestions.ts`** — calls `suggestqueries.google.com/complete/search` with throttling and retry
- **`categorizer.ts`** — rule-based question type classification (via DB patterns) and topic categorization (keyword matching)
- **`pipeline.ts`** — orchestrates: creates scrape_run → loads seeds → generates prefix combinations (seed + Hebrew letters + question prefixes) → fetches, categorizes, upserts

### Cron Endpoints

- `/api/cron/scrape` — daily at 02:00 UTC, secured with `CRON_SECRET` Bearer token
- `/api/cron/volumes` — weekly Sundays at 04:00 UTC

### RTL Handling

The UI is English (`<html lang="en" dir="ltr">`). Hebrew keywords are rendered with `dir="rtl"` and `unicode-bidi: isolate` per element. The `languages.direction` column drives this automatically — see `KeywordBadge` component.

### Dashboard Pages

- `/` — overview with stats cards, trending keywords table, recently discovered keywords
- `/explore` — browse/filter by language, question type, category (URL search params)
- `/keyword/[id]` — detail page with Recharts trend charts (volume + position over time)

All pages are Server Components using `force-dynamic`. Client components: `TrendChart`, `FilterBar`.

## Environment Variables

Configured in `.env.local` (see `.env.example`). Key detail: `DATABASE_URL` must use the Supabase **transaction pooler** (port 6543) with the `pooler.supabase.com` host, not the direct connection which is IPv6-only.

## Tech Stack

Next.js 15 (App Router) · TypeScript (strict) · Tailwind CSS v4 · shadcn/ui (new-york) · Drizzle ORM · Supabase PostgreSQL · Recharts · pnpm · Vercel deployment
