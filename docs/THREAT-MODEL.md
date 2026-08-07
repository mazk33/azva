# Threat model

## Highest-risk assets

Client process/evidence data, financial model inputs/outputs, tenant membership, immutable snapshots, exports, service-role credentials, and calculation integrity.

## Principal threats and controls

- Cross-tenant access: RLS on every tenant table, membership helpers, negative authorization tests, opaque IDs.
- Privilege escalation: invitation-only onboarding, admin-only membership changes, server-side publication/approval, access reviews.
- Calculation manipulation: pure versioned engine, golden fixtures, reviewed masterdata, snapshot engine version, code-owner approval.
- Confidential data leakage: private storage, signed short-lived downloads, telemetry allow-list, log/Sentry scrubbing, synthetic tests.
- Injection and unsafe uploads: schema validation, parameterized database access, content-type/size checks, malware scanning before processing.
- Credential theft: managed secret stores, MFA, no browser service keys, rotation and incident procedures.
- Supply chain compromise: lockfile, `npm ci`, Dependabot, dependency review, CodeQL, provenance review for new packages.
- Audit tampering: append-only client access, restricted admins, external platform logs, export hashes.

Review this model for every new integration, data class, public endpoint, file-processing path, or authorization change.
