import {
  AutomationType,
  CompanyProfile,
  DepartmentDefaults,
  IntegrationReady,
  Masterdata,
  ProcessDetails,
  ResolvedInputs,
} from "./types";

function pickNumber(v: any): number | null {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}
function pickString(v: any): string | null {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  return s ? s : null;
}

/**
 * Resolve a field using hierarchy:
 * process override -> company department defaults -> company defaults -> masterdata default
 *
 * Notes:
 * - All % inputs are treated as 0-100.
 * - For enum fields, values are validated/coerced into allowed set where possible.
 */
export function resolveInputs(
  process: ProcessDetails,
  company: CompanyProfile,
  deptDefaultsByDept: Map<string, DepartmentDefaults>,
  masterdata: Masterdata,
): ResolvedInputs {
  const dept = process.department;
  const deptDefaults = deptDefaultsByDept.get(dept);

  const salary =
    pickNumber(process.salary_annual) ??
    pickNumber(deptDefaults?.salary_annual) ??
    pickNumber(company.salary_annual) ??
    masterdata.getNumber("default_salary_annual", 75000);

  const benefits =
    pickNumber(process.benefits_pct) ??
    pickNumber(deptDefaults?.benefits_pct) ??
    pickNumber(company.benefits_pct) ??
    masterdata.getNumber("default_benefits_pct", 25);

  const exceptionPct =
    pickNumber(process.exception_pct) ??
    pickNumber(deptDefaults?.exception_pct) ??
    pickNumber(company.exception_pct) ??
    masterdata.getNumber("default_exception_pct", 5);

  const errorCost =
    pickNumber(process.error_cost_per_txn) ??
    pickNumber(deptDefaults?.error_cost_per_txn) ??
    pickNumber(company.error_cost_per_txn) ??
    masterdata.getNumber("default_error_cost_per_txn", 15);

  const autoTypeRaw =
    pickString(process.automation_type) ??
    pickString(deptDefaults?.automation_type) ??
    pickString(company.automation_type) ??
    masterdata.getString("default_automation_type", "RPA");

  const automationType: AutomationType = ((): AutomationType => {
    const t = autoTypeRaw.toUpperCase();
    if (t === "RPA") return "RPA";
    if (t === "HIL") return "HIL";
    if (t === "ML") return "ML";
    // fall back to RPA
    return "RPA";
  })();

  const coverage =
    pickNumber(process.auto_coverage_pct) ??
    pickNumber(deptDefaults?.auto_coverage_pct) ??
    pickNumber(company.auto_coverage_pct) ??
    masterdata.getNumber("default_auto_coverage_pct", 70);

  const implCost =
    pickNumber(process.impl_cost) ??
    pickNumber(deptDefaults?.impl_cost) ??
    pickNumber(company.impl_cost) ??
    masterdata.getNumber("default_impl_cost", 30000);

  const supportCost =
    pickNumber(process.support_cost_annual) ??
    pickNumber(deptDefaults?.support_cost_annual) ??
    pickNumber(company.support_cost_annual) ??
    masterdata.getNumber("default_support_cost_annual", 5000);

  const implWeeks =
    pickNumber(process.impl_time_weeks) ??
    pickNumber(deptDefaults?.impl_time_weeks) ??
    pickNumber(company.impl_time_weeks) ??
    masterdata.getNumber("default_impl_time_weeks", 8);

  return {
    company_id: process.company_id,
    department: dept,
    process_id: process.process_id,

    res_salary_annual: salary,
    res_benefits_pct: benefits,
    res_exception_pct: exceptionPct,
    res_error_cost_per_txn: errorCost,
    res_automation_type: automationType,
    res_auto_coverage_pct: coverage,
    res_impl_cost: implCost,
    res_support_cost_annual: supportCost,
    res_impl_time_weeks: implWeeks,
  };
}
