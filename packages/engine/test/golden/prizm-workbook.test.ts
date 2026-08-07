import fs from "node:fs";
import path from "node:path";
import { parse } from "csv-parse/sync";
import { describe, expect, it } from "vitest";
import { calculateProcess } from "../../src/calculator";
import { MasterdataMap } from "../../src/masterdata";
import { resolveInputs } from "../../src/resolver";
import type {
  CompanyProfile,
  DepartmentDefaults,
  ProcessDetails,
} from "../../src/types";

const fixtureDir = path.resolve(import.meta.dirname, "../../fixtures/prizm");
const rows = (name: string) =>
  parse(fs.readFileSync(path.join(fixtureDir, name), "utf8"), {
    columns: true,
    skip_empty_lines: true,
    relax_column_count: true,
  });
const number = (value: unknown) => Number(value);

describe("PRIZM workbook golden regression", () => {
  const company = rows("company-profile.csv")[0] as CompanyProfile;
  const departments = rows("department-defaults.csv") as DepartmentDefaults[];
  const processes = rows("process-details.csv") as ProcessDetails[];
  const expected = new Map(
    rows("calculations.csv").map((row: Record<string, string>) => [
      row.process_id,
      row,
    ]),
  );
  const masterdata = new MasterdataMap(
    rows("masterdata.csv").map((row: Record<string, string>) => ({
      parameter: row.parameter,
      value: row.value,
    })),
  );
  const departmentMap = new Map(
    departments.map((row) => [row.department, row]),
  );

  it.each(processes)(
    "matches workbook-derived mechanics for $process_id",
    (process) => {
      const workbook = expected.get(process.process_id)!;
      const resolved = resolveInputs(
        process,
        company,
        departmentMap,
        masterdata,
      );
      const calculated = calculateProcess(process, resolved, masterdata, {
        include_error_savings: true,
        include_attrition_savings: true,
      });

      expect(resolved.res_salary_annual).toBe(
        number(workbook.res_salary_annual),
      );
      expect(resolved.res_benefits_pct).toBe(number(workbook.res_benefits_pct));
      expect(calculated.annual_txn).toBe(number(workbook.annual_txn));
      expect(calculated.labor_cost_annual).toBeCloseTo(
        number(workbook.labor_cost_annual),
        2,
      );
      expect(calculated.annual_error_savings).toBeCloseTo(
        number(workbook.annual_error_savings),
        2,
      );
      expect(calculated.annual_attrition_savings).toBeCloseTo(
        number(workbook.annual_attrition_savings),
        2,
      );
      expect(calculated.annual_value_optional).toBeCloseTo(
        number(workbook.annual_value_optional),
        2,
      );
      expect(calculated.payback_years).toBeCloseTo(
        number(workbook.payback_years),
        8,
      );
    },
  );

  it("keeps bankable value separate from the workbook's legacy blended annual value", () => {
    const process = processes[0];
    const calculated = calculateProcess(
      process,
      resolveInputs(process, company, departmentMap, masterdata),
      masterdata,
      {
        include_error_savings: true,
        include_attrition_savings: true,
      },
    );
    expect(calculated.annual_value).toBe(calculated.annual_labor_savings);
    expect(calculated.annual_value).not.toBe(
      number(expected.get(process.process_id)!.annual_value),
    );
  });
});
