# PRIZM golden fixtures

These immutable CSVs were extracted from the stored values in `AZVA | PRIZM.xlsx` on 2026-08-06. They are test data, not runtime seed data.

The workbook originated in Google Sheets. Some imported Excel formulas are compatibility wrappers, so the golden suite compares the stored expected values for resolution, labor, optional savings, and payback. The product-approved bankable-first policy intentionally differs from the POC: `annual_value` and ACI use bankable labor savings, while optional error and attrition savings remain scenario outputs.

To replace a fixture, require an ADR, attach calculation-owner approval to the PR, update `manifest.json`, and run `npm run test:golden`.
