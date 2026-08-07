# SOC 2 readiness map

This foundation supports, but does not itself establish, SOC 2 compliance.

| Control area           | Repository evidence                                | Operational evidence still required                              |
| ---------------------- | -------------------------------------------------- | ---------------------------------------------------------------- |
| Change management      | Protected-branch design, PR template, CI, releases | GitHub settings export, sampled approvals/deployments            |
| Access control         | Tenant roles, RLS, least-privilege design          | MFA enforcement, access reviews, joiner/mover/leaver records     |
| Security monitoring    | Sentry/PostHog rules, CodeQL, dependency scans     | Alert tests, incident tickets, vulnerability remediation records |
| Availability           | Backup/restore and incident runbooks               | Restore-test evidence, uptime reports, incident exercises        |
| Confidentiality        | Data classification and telemetry restrictions     | Vendor DPAs, retention configuration, deletion evidence          |
| Risk/vendor management | Approved stack recorded in ADR                     | Annual risk assessment and vendor reviews                        |

Before audit readiness: assign control owners, adopt a policy repository, configure SSO/MFA, inventory vendors/assets, conduct risk assessment, run access reviews, test incident response and restore, and collect evidence continuously for the audit period.
