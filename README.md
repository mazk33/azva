# AZVA PRIZM

PRIZM is an evidence-led automation diligence and self-assessment platform. The first product motion is PE diligence; company self-assessment follows on the same multi-tenant foundation.

## Architecture

- `apps/web`: Next.js application and Supabase project
- `packages/engine`: deterministic TypeScript calculation engine
- `docs`: product, architecture, security, operations, and delivery documentation
- `.github`: CI, security scanning, release, ownership, and contribution controls

The recommended hosted stack is Vercel + managed Supabase. It minimizes operational surface area while preserving Postgres portability. PostHog, Sentry, and Resend are isolated integrations and can be replaced behind application adapters.

## Local setup

Prerequisites: Node 22, npm 10–11, Docker Desktop, and Supabase CLI.

```bash
npm ci
cp .env.example .env.local
cd apps/web && supabase start && cd ../..
npm run dev
```

Copy the local Supabase URL and keys printed by `supabase status` into `.env.local`. Never commit secrets or use production data locally.

## Quality commands

```bash
npm run validate
npm run test:golden
npm run test:e2e
cd apps/web && supabase db reset && supabase test db
```

`npm run validate` is the pull-request baseline: formatting, linting, type checking, unit/golden tests, and production build. E2E and database tests are separate because they require browsers or Docker.

## Delivery

Use short-lived branches named `feature/PRIZM-123-description`, `fix/PRIZM-123-description`, or `chore/PRIZM-123-description`. Every PR links a Linear issue, passes required checks, receives code-owner review, and is squash-merged. Protect `main`; never push directly.

See [Development](docs/DEVELOPMENT.md), [Architecture](docs/ARCHITECTURE.md), [Security](SECURITY.md), [Operations](docs/OPERATIONS.md), and the [Backlog](docs/BACKLOG.md).
