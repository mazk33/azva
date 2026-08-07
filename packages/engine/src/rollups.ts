import {
  DepartmentRollup,
  CompanyRollup,
  ProcessDetails,
  ProcessCalculations,
  ResolvedInputs,
} from "./types";

function safeNum(n: any): number {
  const x = Number(n);
  return Number.isFinite(x) ? x : 0;
}

export function rollupDepartments(
  items: Array<{ process: ProcessDetails; calc: ProcessCalculations }>,
): DepartmentRollup[] {
  const byDept = new Map<
    string,
    Array<{ process: ProcessDetails; calc: ProcessCalculations }>
  >();
  for (const it of items) {
    const d = it.process.department;
    if (!byDept.has(d)) byDept.set(d, []);
    byDept.get(d)!.push(it);
  }

  const out: DepartmentRollup[] = [];
  for (const [dept, arr] of byDept.entries()) {
    const process_count = arr.length;
    const total_annual_value = arr.reduce(
      (s, x) => s + safeNum(x.calc.annual_value),
      0,
    );

    // value-weighted ACI
    const denom = arr.reduce((s, x) => s + safeNum(x.calc.annual_value), 0);
    const num = arr.reduce(
      (s, x) => s + safeNum(x.calc.process_aci) * safeNum(x.calc.annual_value),
      0,
    );
    const weighted_aci_by_value = denom > 0 ? num / denom : 0;

    // labor-weighted optional
    const denomL = arr.reduce(
      (s, x) => s + safeNum(x.calc.labor_cost_annual),
      0,
    );
    const numL = arr.reduce(
      (s, x) =>
        s + safeNum(x.calc.process_aci) * safeNum(x.calc.labor_cost_annual),
      0,
    );
    const weighted_aci_by_labor = denomL > 0 ? numL / denomL : 0;

    out.push({
      department: dept,
      process_count,
      total_annual_value,
      weighted_aci_by_value,
      weighted_aci_by_labor,
    });
  }

  // sort by total annual value desc
  out.sort((a, b) => b.total_annual_value - a.total_annual_value);
  return out;
}

export function rollupCompany(
  company_id: string,
  items: Array<{
    process: ProcessDetails;
    resolved: ResolvedInputs;
    calc: ProcessCalculations;
  }>,
): CompanyRollup {
  const process_count = items.length;
  const total_annual_value = items.reduce(
    (s, x) => s + safeNum(x.calc.annual_value),
    0,
  );
  const total_impl_cost = items.reduce(
    (sum, item) => sum + safeNum(item.resolved.res_impl_cost),
    0,
  );
  const total_run_cost = items.reduce(
    (sum, item) => sum + safeNum(item.resolved.res_support_cost_annual),
    0,
  );

  const denom = items.reduce((s, x) => s + safeNum(x.calc.annual_value), 0);
  const num = items.reduce(
    (s, x) => s + safeNum(x.calc.process_aci) * safeNum(x.calc.annual_value),
    0,
  );
  const company_aci_weighted_by_value = denom > 0 ? num / denom : 0;

  return {
    company_id,
    company_aci_weighted_by_value,
    total_annual_value,
    total_impl_cost,
    total_run_cost,
    process_count,
  };
}
