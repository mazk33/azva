# ADR-0001: Managed Next.js and Supabase with organization tenancy

- Status: accepted
- Date: 2026-08-06

## Context

PRIZM needs fast delivery, strong tenant isolation, auth, relational auditability, preview deployments, and a small operating footprint.

## Decision

Use npm workspaces, Next.js on Vercel, and managed Supabase Auth/Postgres/Storage. Enforce organization tenancy with database RLS. Use PostHog, Sentry, and Resend through replaceable adapters.

This decision was reconfirmed after comparing a direct AWS build. Vercel plus Supabase remains the recommended starting architecture because it provides native Next.js previews, isolated Supabase preview branches, managed auth/RLS, regional Postgres, and SOC 2 Type 2 vendor controls with substantially less platform code. Reassess AWS when customer procurement requires a single-cloud boundary, private networking is mandatory, or scale makes managed-service pricing materially unfavorable.

## Consequences

The team must test RLS explicitly and keep service-role access server-only. Use paid plans that provide required audit artifacts, backups, preview protection, and support before production. Managed services reduce operational load but require vendor review, regional configuration, and exit planning. Postgres and the pure TypeScript engine preserve the principal portability paths.

## Alternatives considered

AWS-native infrastructure offers more control but materially increases initial platform and compliance workload. A custom auth/database layer creates unnecessary security-critical code at this stage.
