# Architecture

## Product boundaries

PRIZM supports multiple companies per organization and multiple assessments per company. Assessments can be snapshotted, compared, published in-product, and exported. Company department defaults are analyst-editable and audited. Wizard-first workflows and a power-user grid write through the same authorization and validation layer.

ACI is bankable-first. Optional error and attrition savings are scenario values and do not silently inflate the bankable headline. Public profile visibility is `none`, `minimal`, or `extended`.

## Components

1. Next.js renders the product and runs trusted server-side orchestration.
2. Supabase Auth handles magic links plus Google/Microsoft OAuth initially. Enterprise SSO can be enabled without changing tenant membership tables.
3. Postgres is the system of record. RLS is the final authorization boundary.
4. The TypeScript engine is deterministic and has no network or database dependencies.
5. Object storage holds immutable exports; metadata and hashes remain in Postgres.
6. Sentry captures failures, PostHog captures allow-listed behavioral events, and Resend sends transactional email.

## Authorization

Roles are `azva_admin`, `azva_analyst`, `client_admin`, `client_contributor`, and `viewer`. Membership is organization-scoped. Analysts/admins manage companies and defaults; contributors edit draft assessment inputs; viewers read. Publishing, baseline approval, and membership administration require elevated server-side workflows and explicit tests.

## Data lifecycle

Draft inputs are mutable and audited. Approval creates an immutable snapshot that records engine version. Comparisons reference snapshots, never mutable drafts. Exports reference snapshots and store a SHA-256 digest. Retention and deletion are handled by documented administrative workflows, not cascading ad hoc deletes.

## Decision records

Architecture decisions live in `docs/adr`. Use the template for decisions that change trust boundaries, core dependencies, calculation policy, data classification, or deployment topology.
