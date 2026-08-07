import { describe, expect, it } from "vitest";
import { rollupCompany, rollupDepartments } from "../../src/rollups";
import { valuationBridge } from "../../src/valuation";
import type {
  ProcessCalculations,
  ProcessDetails,
  ResolvedInputs,
} from "../../src/types";

const process = (department: string, process_id: string): ProcessDetails => ({
  company_id: "c1",
  department,
  process_id,
  process_name: process_id,
});
const calculation = (
  annual_value: number,
  process_aci: number,
  labor_cost_annual = annual_value,
): ProcessCalculations => ({
  annual_txn: 1,
  labor_cost_annual,
  cost_per_txn: 1,
  efficiency_gain_pct: 1,
  annual_labor_savings: annual_value,
  annual_error_savings: 0,
  annual_attrition_savings: 0,
  annual_value_optional: annual_value,
  annual_value,
  payback_years: 1,
  roi_pct: 100,
  feasibility_score: 50,
  value_score: 50,
  roi_score: 50,
  process_aci,
});
const resolved = (impl: number, run: number): ResolvedInputs => ({
  company_id: "c1",
  department: "Finance",
  process_id: "p1",
  res_salary_annual: 1,
  res_benefits_pct: 0,
  res_exception_pct: 0,
  res_error_cost_per_txn: 0,
  res_automation_type: "RPA",
  res_auto_coverage_pct: 0,
  res_impl_cost: impl,
  res_support_cost_annual: run,
  res_impl_time_weeks: 1,
});

describe("rollups", () => {
  it("sorts departments and calculates weighted ACI", () => {
    const result = rollupDepartments([
      { process: process("Finance", "p1"), calc: calculation(100, 50) },
      { process: process("Finance", "p2"), calc: calculation(300, 100) },
      { process: process("Sales", "p3"), calc: calculation(50, 20) },
    ]);
    expect(result[0]).toMatchObject({
      department: "Finance",
      process_count: 2,
      total_annual_value: 400,
    });
    expect(result[0].weighted_aci_by_value).toBe(87.5);
  });

  it("uses resolved implementation and run costs for company totals", () => {
    const result = rollupCompany("c1", [
      {
        process: process("Finance", "p1"),
        resolved: resolved(25, 5),
        calc: calculation(100, 50),
      },
      {
        process: process("Sales", "p2"),
        resolved: resolved(75, 10),
        calc: calculation(300, 100),
      },
    ]);
    expect(result).toMatchObject({
      total_annual_value: 400,
      total_impl_cost: 100,
      total_run_cost: 15,
    });
    expect(result.company_aci_weighted_by_value).toBe(87.5);
  });
});

describe("valuationBridge", () => {
  it("applies confidence, ramp, one-time implementation cost, and recurring run cost", () => {
    const result = valuationBridge(
      {
        ebitda0: 1000,
        multiple0: 10,
        horizon_years: 3,
        confidence_factor: 0.5,
        ramp: [0.4, 0.8],
      },
      100,
      20,
      5,
    );
    expect(result.ev_today).toBe(10000);
    expect(result.rows.map((row) => row.incremental_ebitda_net)).toEqual([
      -5, 35, 45,
    ]);
    expect(result.rows[2].cumulative_investment).toBe(35);
    expect(result.rows[2].cumulative_net_benefit).toBe(75);
  });
});
