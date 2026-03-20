# AI Ops OS

B2B SaaS for UK/EU construction SMEs: mobile-first site diary capture, job costing, CDM 2015 doc generation, and AI-assisted reporting.

## Tech Stack

- Framework: Next.js 16 (App Router)
- Language: TypeScript (strict)
- Database: PostgreSQL via Neon (built-in connection pooling)
- ORM: Prisma
- Auth: NextAuth.js v5 — custom multi-tenancy via `organisationId` on session/JWT
- Background jobs: Trigger.dev v3
- AI: Vercel AI SDK + Anthropic Claude (model pinned in env: `AI_MODEL`)
- Storage: Cloudflare R2 (S3-compatible, zero egress costs)
- Styling: Tailwind CSS v4 + shadcn/ui
- PDF: @react-pdf/renderer (run inside Trigger.dev jobs)
- PWA/Offline: Serwist (App Router compatible)
- Email: Resend
- Error tracking: Sentry
- Testing: Vitest (unit/integration) + Playwright (E2E)
- Deployment: Vercel

## Project Structure

```
src/
  app/          # Next.js App Router pages and layouts
  components/   # React components (shadcn/ui lives here)
  lib/          # Shared utilities, Prisma client, auth config
  server/       # Server-only logic (DB queries, service layer)
  jobs/         # Trigger.dev background job definitions
  types/        # Shared TypeScript types
prisma/
  schema.prisma
docs/           # decisions.md, bugs.md, key_facts.md
public/         # Static assets
```

## Commands

- Install: `npm install`
- Dev server: `npm run dev`
- Build: `npm run build`
- Lint: `npm run lint`
- Test (unit): `npx vitest`
- Test (E2E): `npx playwright test`
- DB migrate: `npx prisma migrate dev`
- DB push (schema sync): `npx prisma db push`
- DB studio: `npx prisma studio`

## Code Standards

- TypeScript strict mode — no `any`, no `ts-ignore` without comment
- Server Components by default; only add `"use client"` when you need interactivity
- All DB access goes through `src/server/` — never query Prisma directly in components
- Multi-tenancy: every DB query must filter by `organisationId` from session
- Long-running tasks (AI generation, PDF rendering) always go through Trigger.dev jobs — never in API routes

## Gotchas

<!-- Add rules here as mistakes happen — format: "Don't do X; prefer Y because Z" -->

## Context Rules

### For Bug Fixes

- Understand root cause before fixing
- Write a regression test
- Update docs/bugs.md with root cause

### For New Features

- Plan first for anything touching 3+ files
- Write tests alongside implementation
- Commit after each completed unit

### For Refactoring

- Don't change functionality
- Tests must stay green
- Proceed step by step

## Read When Needed

- Before deployment: read docs/decisions.md
- Before debugging: check docs/bugs.md for known root causes
- Before env setup: check docs/key_facts.md for all required vars
