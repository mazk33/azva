# Development lifecycle

## Environments

- Local: synthetic data, local Supabase, developer machine
- Preview: one Vercel preview per PR, isolated non-production Supabase branch when schema changes
- Staging: production-like integrations, synthetic test tenants
- Production: protected deployment with separate secrets and database

Never share credentials or databases between environments. Schema changes are forward-only timestamped migrations. Test locally, preview, back up production, deploy, verify, and retain a roll-forward mitigation; do not edit production schema manually.

## Testing pyramid

- Unit: engine calculations, validation, policies, and pure application services
- Golden regression: POC fixture parity and explicit, reviewed product-policy deviations
- Integration: Supabase client/server adapters and transactional workflows
- Database: pgTAP schema, grants, RLS allow/deny tests, and audit behavior
- E2E: critical PE diligence journey, self-assessment, comparison, publishing, and exports

Every defect receives a failing regression test before the fix where practical. Flaky tests are treated as defects, not retried indefinitely.

## Pull requests

Keep PRs reviewable, usually under 400 changed lines excluding generated artifacts and migrations. Required checks are CI, database tests, dependency review, CodeQL, and preview deployment. Database/RLS, auth, export, and engine-policy changes require a designated owner.

## Linear workflow

Use `Backlog → Ready → In Progress → In Review → Done`, with `Blocked` as an explicit state. Each issue includes outcome, acceptance criteria, security/data impact, analytics event impact, test plan, and release notes. Link PRs with `PRIZM-123` in branch, title, and PR body. Configure Linear’s GitHub integration to move issues on PR open/merge; do not give automation permission to merge.
