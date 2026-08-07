# Contributing

1. Start from a prioritized Linear issue with acceptance criteria and a named owner.
2. Branch from current `main` using the conventions in `README.md`.
3. Keep changes small; add an ADR for durable architecture or product-policy decisions.
4. Add tests at the lowest useful level. Calculation changes require golden-test review and calculation-owner approval.
5. Run `npm run validate`; run database and E2E tests when those surfaces change.
6. Complete the PR template. One approving code owner and all required checks are mandatory.

Do not put client data in issues, logs, screenshots, analytics, fixtures, or test environments. Use synthetic data.

Commits should follow Conventional Commits, for example `feat(engine): add comparison policy` or `fix(rls): restrict snapshot creation`.
