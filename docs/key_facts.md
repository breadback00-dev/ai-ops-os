# Key Facts (ports, env vars, external services)

## Dev Server

- Port: 3000 (default Next.js)

## Required Environment Variables

```
# Database
DATABASE_URL=               # Neon PostgreSQL connection string (pooled)
DATABASE_URL_UNPOOLED=      # Neon direct connection (for migrations)

# Auth (NextAuth v5 — different names from v4)
AUTH_SECRET=                # generate: npx auth secret  (was NEXTAUTH_SECRET in v4)
# AUTH_URL not needed in dev — Next.js infers it automatically

# AI
ANTHROPIC_API_KEY=          # Anthropic console

# Storage
R2_ACCOUNT_ID=              # Cloudflare dashboard
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=

# Email
RESEND_API_KEY=

# Background jobs
TRIGGER_SECRET_KEY=         # Trigger.dev dashboard

# Error tracking
NEXT_PUBLIC_SENTRY_DSN=
```

## External Services

- Database: Neon (neon.tech)
- Auth: NextAuth.js v5
- Background jobs: Trigger.dev v3
- AI: Anthropic Claude via Vercel AI SDK
- Storage: Cloudflare R2
- Email: Resend
- Error tracking: Sentry
- Deployment: Vercel
