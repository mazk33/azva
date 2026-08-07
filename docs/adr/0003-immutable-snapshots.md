# ADR-0003: Immutable assessment snapshots

- Status: accepted
- Date: 2026-08-06

## Decision

Draft assessment data remains editable and audited. Approval/publishing creates an immutable JSON snapshot with engine version. Comparisons and exports reference snapshots.

## Consequences

Historical results remain reproducible even as defaults and engine versions change. Snapshot creation must be transactional and validated by an application service; client roles cannot update or delete snapshots.
