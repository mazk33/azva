import { describe, expect, it } from "vitest";
import { MasterdataMap } from "../../src/masterdata";
import { resolveInputs } from "../../src/resolver";
import type {
  CompanyProfile,
  DepartmentDefaults,
  ProcessDetails,
} from "../../src/types";

const masterdata = new MasterdataMap([
  { parameter: "default_salary_annual", value: "75000" },
  { parameter: "default_benefits_pct", value: "25" },
  { parameter: "default_exception_pct", value: "5" },
  { parameter: "default_error_cost_per_txn", value: "15" },
  { parameter: "default_automation_type", value: "RPA" },
  { parameter: "default_auto_coverage_pct", value: "70" },
  { parameter: "default_impl_cost", value: "30000" },
  { parameter: "default_support_cost_annual", value: "5000" },
  { parameter: "default_impl_time_weeks", value: "8" },
]);

const company: CompanyProfile = {
  company_id: "c1",
  company_name: "Example",
  salary_annual: 80000,
};
const department: DepartmentDefaults = {
  company_id: "c1",
  department: "Finance",
  salary_annual: 90000,
};
const process: ProcessDetails = {
  company_id: "c1",
  department: "Finance",
  process_id: "p1",
  process_name: "Reconciliation",
  salary_annual: 100000,
};

describe("resolveInputs", () => {
  it("applies process, department, company, then masterdata precedence", () => {
    const resolved = resolveInputs(
      process,
      company,
      new Map([["Finance", department]]),
      masterdata,
    );
    expect(resolved).toMatchObject({
      res_salary_annual: 100000,
      res_benefits_pct: 25,
      res_automation_type: "RPA",
    });
  });

  it("does not treat zero as missing", () => {
    const resolved = resolveInputs(
      { ...process, salary_annual: 0, benefits_pct: 0 },
      company,
      new Map([["Finance", department]]),
      masterdata,
    );
    expect(resolved.res_salary_annual).toBe(0);
    expect(resolved.res_benefits_pct).toBe(0);
  });
});
