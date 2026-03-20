# Architectural Decision Records

## ADR-001: Tech Stack Selection (2026-03-19)

**Decision:** Next.js 16 (App Router) + TypeScript strict, PostgreSQL via Neon, Prisma ORM, NextAuth.js v5 (custom multi-tenancy), Trigger.dev v3, Vercel AI SDK + Claude, Cloudflare R2, Tailwind + shadcn/ui, Serwist PWA, Resend, Sentry, Vercel.

**Rationale:**

- Single full-stack repo reduces operational complexity for solo dev
- Neon chosen over Supabase: cheaper, better Prisma DX, no auth lock-in
- Cloudflare R2 chosen over AWS S3: zero egress costs (PDFs/photos add up)
- NextAuth.js over Supabase Auth: flexible for custom multi-tenant logic
- Trigger.dev: AI doc generation takes 10-30s — cannot run in Next.js API routes
- Serwist over next-pwa: App Router compatible, next-pwa unmaintained
- Prisma Accelerate deferred: Neon has built-in connection pooling

**Consequences:** No Supabase dependency. Auth and storage are separate concerns. PWA via Serwist.
