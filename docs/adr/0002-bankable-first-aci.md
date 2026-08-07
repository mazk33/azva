# ADR-0002: Bankable-first ACI and scenario separation

- Status: accepted
- Date: 2026-08-06

## Decision

Base annual value and value scoring use bankable labor savings. Error and attrition savings are explicit optional scenarios. The UI and exports must display base and optional values separately.

## Consequences

The POC workbook's blended `annual_value` and ACI are legacy reference outputs, not the new source of truth. Golden tests retain parity for shared mechanics and explicitly test the approved divergence.
