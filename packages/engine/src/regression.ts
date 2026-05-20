import fs from "node:fs";
import path from "node:path";
import { parse } from "csv-parse/sync";
import { MasterdataMap } from "./masterdata";
import { resolveInputs } from "./resolver";
import { calculateProcess } from "./calculator";
import { ProcessDetails, CompanyProfile, DepartmentDefaults } from "./types";

function readCsv(file: string) {
  const text = fs.readFileSync(file, "utf8");
  return parse(text, { columns: true, skip_empty_lines: true });
}
function num(v: any): number | null {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}
function assertClose(label: string, got: number | null, want: number | null, tol: number, ctx: string) {
  if (want === null) return;
  if (got === null || Math.abs(got - want) > tol) {
    throw new Error(`Mismatch ${ctx} ${label}: got=${got} want=${want}`);
  }
}

const FIX = process.env.PRIZM_FIXTURES_DIR || path.resolve(process.cwd(), "fixtures/prizm");

const mdRows = readCsv(path.join(FIX, "AZVA | PRIZM - Masterdata.csv"));
const mdItems = mdRows
  .filter((r: any) => r.parameter && r.value)
  .map((r: any) => ({ parameter: r.parameter, value: r.value }));
const md = new MasterdataMap(mdItems as any);

const companyRows = readCsv(path.join(FIX, "AZVA | PRIZM - Company Profile.csv"));
const company = companyRows[0] as CompanyProfile;

const deptRows = readCsv(path.join(FIX, "AZVA | PRIZM - Department Defaults.csv")) as DepartmentDefaults[];
const deptMap = new Map<string, DepartmentDefaults>();
for (const d of deptRows) {
  if (d && (d as any).department) deptMap.set((d as any).department, d);
}

const procRows = readCsv(path.join(FIX, "AZVA | PRIZM - Process Details.csv")) as ProcessDetails[];

const expRows = readCsv(path.join(FIX, "AZVA | PRIZM - Calculations.csv"));
const expById = new Map<string, any>();
for (const r of expRows) {
  if (r.process_id) expById.set(r.process_id, r);
}

const toggles = { include_error_savings: true, include_attrition_savings: true };

for (const p of procRows) {
  if (!p.process_id) continue;
  const exp = expById.get(p.process_id);
  if (!exp) continue;

  const resolved = resolveInputs(p, company, deptMap, md);
  const calc = calculateProcess(p, resolved, md, toggles, true);

  const ctx = p.process_id;

  // tolerances (adjust as needed)
  assertClose("annual_txn", calc.annual_txn, num(exp.annual_txn), 1e-6, ctx);
  assertClose("labor_cost_annual", calc.labor_cost_annual, num(exp.labor_cost_annual), 1e-2, ctx);
  assertClose("annual_labor_savings", calc.annual_labor_savings, num(exp.annual_labor_savings), 1e-2, ctx);
  assertClose("annual_error_savings", calc.annual_error_savings, num(exp.annual_error_savings), 1e-2, ctx);
  assertClose("annual_value_optional", calc.annual_value_optional, num(exp.annual_value_optional), 1e-2, ctx);
  // payback can differ if your sheet uses different policy; compare if present
  assertClose("payback_years", calc.payback_years, num(exp.payback_years), 1e-3, ctx);
  assertClose("process_aci", calc.process_aci, num(exp.process_aci), 1e-6, ctx);
}

console.log("Regression OK");