# Ross County Gap Mapper

Local Economy Gap Mapper and Partnership Engine for Ross County and southern Ohio.

Conservative, government-friendly UI. Multi-agent Next.js application. Built for practical local use under a part-time schedule.

## Purpose

Maintain a living model of supply, demand signals, and capacity in Ross County (and later neighboring counties). Surface ranked gaps with evidence. Generate specific, low-friction partnership or service proposals between local providers and customers or other businesses.

This is not a static directory. Outcomes feed back into the model so rankings improve over time.

## UI Principles

- Conservative and government-friendly.
- Inspired by the United States Web Design System (USWDS).
- Muted palette: navy (#005ea2), dark gray (#1b1b1b), light grays, white.
- High contrast, clear hierarchy, generous whitespace.
- No bright colors, no neon, no decorative or flaky graphics.
- Accessible, mobile-friendly, print-friendly where practical.
- Typography focused on legibility (system fonts or Source Sans / Merriweather equivalents).

## Current Endpoints

- `POST /api/ingest` — Fetches Census County Business Patterns 2023 for Ross County (FIPS 39/141) and stores establishment counts by NAICS. Clears prior Census-derived records on each run.
- `GET /api/gaps` — Returns gaps, filterable by `category` and `status` query params.
- `POST /api/gaps` — Runs a rule-based gap analysis on ingested business data and stores results. Full Grok agent scoring replaces this later.

The dashboard starts empty. Nothing appears until the first successful ingestion and analysis run.

## Data Sources (Phase 1)

All public or freely accessible:

- US Census County Business Patterns (CBP) API — establishments by NAICS for Ross County. (Implemented)
- BLS Quarterly Census of Employment and Wages (QCEW) — employment and wage context.
- Ohio Secretary of State Business Search (businesssearch.ohiosos.gov) — entity status and filings. Monthly new-filing reports where available.
- Ohio eLicense system for professional licenses.
- Chillicothe Ross Chamber of Commerce member directory patterns.
- Google Places / Maps for operational business inventory (addresses, categories, review signals).
- Census QuickFacts and ACS for population and demographic context (Ross County ~76,400 as of 2025 estimates).

No private credentials required for the first working version beyond a Postgres connection string.

## Architecture

- Next.js 15 App Router (TypeScript).
- Postgres via Supabase or Neon for the knowledge base.
- Tailwind CSS constrained to the muted palette above.
- Grok agents invoked via API routes (scheduled or on-demand).
- Simple auth later for provider claiming.
- Stripe later for optional paid matching.

### Agent Roster

1. **Gap Analyst** — Compares supply against population, seasonal patterns, and public signals. Outputs ranked gaps with evidence and confidence.
2. **Provider Matcher** — Scores existing businesses on capacity, proximity, and fit.
3. **Proposal Writer** — Drafts specific partnership language, pricing ranges, and next steps. Practical, low-pressure tone.
4. **Impact Tracker** — Records outcomes and feeds them back into the model.

Prompt skeletons live in `agents/prompts.md`.

## Database Setup

1. Create a free Postgres database on Neon or Supabase.
2. Copy `.env.example` to `.env` and set `DATABASE_URL`.
3. Run:

```bash
npm install
npx prisma generate
npx prisma db push
```

The schema is ready. Tables stay empty until the first ingestion.

## Database Schema

See `prisma/schema.prisma`. Core tables:

- Business (name, address, category/NAICS, capacity signals, claimed status)
- Gap (category, description, evidence, confidence, status)
- Proposal (linked to gap and providers, text, status)
- Outcome (accepted/declined/completed, notes, date)

## Build Phases

1. Schema + ingestion for 3–4 categories (home services, food, logistics, light construction). Basic Gap Analyst + dashboard. (In progress — Census CBP live)
2. Proposal Writer, PDF/email export, provider claim flow.
3. Outcome feedback loop, Stripe, expansion to a second county.

## Getting Started

```bash
npm install
npm run dev
```

Deploy to Vercel. Set `DATABASE_URL` in the Vercel project environment variables before the first production run.

This project is designed to ship in focused evening or weekend blocks around a USPS schedule.
