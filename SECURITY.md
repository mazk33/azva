# Security policy

## Reporting

Do not open public issues for vulnerabilities. Report privately to the designated AZVA security owner and include affected version, impact, and reproducible evidence without client data. Add the final contact address before making the repository public.

## Baseline controls

- Organization isolation is enforced with Postgres RLS, not UI checks.
- Service-role keys are server-only and must be held in Vercel/Supabase secret stores.
- Snapshot, export, and audit records are append-only to client roles.
- Production access requires MFA, least privilege, quarterly reviews, and time-bounded support access.
- No employee-level data is in scope. Company/process data is confidential business information.
- PostHog accepts opaque IDs and allow-listed events only; Sentry must scrub request bodies and confidential fields.
- Encryption in transit and at rest is required. Backups and restore tests follow the operations runbook.

## Vulnerability SLA

- Critical: triage immediately, mitigate within 24 hours
- High: triage within one business day, remediate within 7 days
- Medium: remediate within 30 days
- Low: remediate within 90 days

SOC 2 readiness requires evidence that these controls operate; repository configuration alone is not certification.
