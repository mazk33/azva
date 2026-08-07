# Product and engineering backlog

Import these epics/issues into Linear after creating the `PRIZM` team. Priority is ordered within each phase.

## P0 — Foundation and risk closure

1. Configure GitHub branch protection, CODEOWNERS teams, secret scanning/push protection, and environments.
2. Provision separate Supabase local/preview/staging/production projects; verify migrations and full RLS allow/deny pgTAP matrix.
3. Implement auth with magic link, Google, and Microsoft; invitation-only production signup and organization onboarding.
4. Add server/client Supabase adapters and enforce trusted server-only service-role use.
5. Implement transactional snapshot creation and immutable export storage with hash verification.
6. Reconcile calculation engine policy with the workbook owner; approve baseline masterdata and tolerance rules.
7. Configure Sentry scrubbing, PostHog allow-list, Resend domains, environment separation, and alert owners.
8. Complete threat model, vendor review, data retention schedule, incident exercise, and restore test.

## P1 — PE diligence MVP

1. Organization/company administration and analyst roles.
2. Wizard: company profile → departments/defaults → process inventory → evidence → scenarios → review.
3. Power-user process grid using identical validation/application services.
4. Manufacturing baseline pack with approval/versioning workflow.
5. Bankable-first ACI results, optional scenario toggles, confidence/evidence indicators, and valuation bridge.
6. Assessment approval, snapshot, comparison, and audit-history views.
7. In-product publish plus PDF/XLSX/CSV exports.
8. Public profiles with none/minimal/extended consent and publication controls.
9. Critical E2E, accessibility, performance, tenant-isolation, and export-integrity tests.

## P2 — Coverage and self-assessment

1. BFSI and Retail baseline packs with subject-matter review.
2. Company self-assessment mode, invitations, guidance, completeness scoring, and analyst handoff.
3. Portfolio/company comparison views and cohort benchmarks with minimum aggregation thresholds.
4. Enterprise SSO/SCIM requirements and pilot.
5. Product funnel dashboards and activation/retention definitions.

## P3 — Scale and assurance

1. Background job architecture for large imports/exports and idempotency controls.
2. Formal retention/deletion workflow, legal hold requirements, and customer export.
3. Performance/load tests and database capacity plan.
4. External penetration test and remediation.
5. SOC 2 audit readiness assessment and continuous evidence automation.

## Definition of done

Acceptance criteria met; security/data impact reviewed; tests and documentation updated; analytics reviewed for confidentiality; migrations validated; accessibility checked for UI; observability added; required approvals and release notes complete.
