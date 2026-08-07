# Analytics and privacy

PostHog is recommended for product analytics and Sentry for operational telemetry. Both must use regional hosting and retention settings approved during vendor review.

Events are defined centrally in code. Allowed properties are opaque organization/user/assessment IDs, role, assessment mode, wizard step identifier, export format, visibility enum, and success/failure status. Prohibited properties include company names, process content, evidence, free text, model inputs, savings values, and uploaded document content.

Initial funnel: assessment created → company profile completed → process inventory completed → review completed → snapshot approved → report published/exported. Track self-assessment separately from PE diligence.
