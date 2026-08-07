# Operations

## Deployments

Vercel deploys previews from PRs and production from protected `main`. Supabase migrations run as a separate reviewed deployment step before application promotion when backward-compatible; otherwise use expand/migrate/contract across releases.

## Observability

- Sentry: errors, traces, release identifier, environment, opaque organization/assessment IDs
- PostHog: allow-listed product events and funnels; no financial values, names, notes, evidence, or descriptions
- Vercel/Supabase: platform health, function latency, database connections, slow queries, auth failures

Initial alerts: error-rate spike, p95 request latency, failed auth spike, migration failure, database saturation, export failures, and background-job backlog. Each alert needs an owner and runbook before production launch.

## Incident response

1. Declare severity and incident lead.
2. Preserve evidence and open a private timeline.
3. Contain impact; rotate affected credentials when indicated.
4. Communicate at an agreed cadence.
5. Restore service and validate tenant isolation/data integrity.
6. Complete a blameless review with actions and owners within five business days.

## Backup and recovery

Enable Supabase point-in-time recovery for production. Quarterly, restore to an isolated project and verify row counts, RLS, snapshots, and representative exports. Initial targets: RPO ≤24 hours and RTO ≤8 hours; tighten after business impact review.

## Release and rollback

Use SemVer and Conventional Commits. Tag production releases `vX.Y.Z`; GitHub generates release notes. Application rollback uses the last verified Vercel deployment. Database rollback prefers a corrective forward migration; destructive migrations require backup verification and an approved recovery plan.
