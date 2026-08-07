import {
  Masterdata,
  ProcessDetails,
  ResolvedInputs,
  ProcessCalculations,
  ScenarioToggles,
  AutomationType,
} from "./types";

/**
 * Helpers
 */
function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}
function n0(x: any, fallback = 0): number {
  const s = (x ?? "").toString().trim();
  if (!s) return fallback;
  const n = Number(s);
  return Number.isFinite(n) ? n : fallback;
}
function round(n: number, d = 0): number {
  const p = Math.pow(10, d);
  return Math.round(n * p) / p;
}

function efficiencyFactor(type: AutomationType, md: Masterdata): number {
  if (type === "RPA") return md.getNumber("efficiency_factor_RPA", 0.8);
  if (type === "HIL") return md.getNumber("efficiency_factor_HIL", 0.6);
  return md.getNumber("efficiency_factor_ML", 0.5);
}
function errorReductionFactor(type: AutomationType, md: Masterdata): number {
  if (type === "RPA") return md.getNumber("error_reduction_RPA", 0.6);
  if (type === "HIL") return md.getNumber("error_reduction_HIL", 0.4);
  return md.getNumber("error_reduction_ML", 0.7);
}

function integrationScore(
  integration: string | undefined,
  md: Masterdata,
): number {
  if (integration === "Y") return md.getNumber("integration_score_Y", 100);
  if (integration === "Partial")
    return md.getNumber("integration_score_Partial", 60);
  return md.getNumber("integration_score_N", 20);
}

/**
 * Feasibility score (0-100)
 * Linear model:
 *  - penalty judgment_pct (0-100)
 *  - penalty exception_pct (0-100) [resolved]
 *  - uplift digitization (0-100)
 *  - uplift integration score
 */
export function feasibilityScore(
  process: ProcessDetails,
  resolved: ResolvedInputs,
  md: Masterdata,
): number {
  const wj = md.getNumber("w_judgment", 0.3);
  const we = md.getNumber("w_exception", 0.2);
  const wd = md.getNumber("w_digitization", 0.3);
  const wi = md.getNumber("w_integration", 0.2);

  const judgment = clamp(n0(process.judgment_pct, 0), 0, 100);
  const exception = clamp(resolved.res_exception_pct, 0, 100);
  const digitization = clamp(
    n0(process.digitization, md.getNumber("default_digitization", 60)),
    0,
    100,
  );
  const integ = integrationScore(process.integration_ready, md);

  const score =
    (100 - judgment) * wj +
    (100 - exception) * we +
    digitization * wd +
    integ * wi;
  return clamp(Math.round(score), 0, 100);
}

/**
 * Value score (0-100) based on BANKABLE annual_value (not optional), scaled by value_low/value_high.
 */
export function valueScore(
  bankableAnnualValue: number,
  md: Masterdata,
): number {
  const low = md.getNumber("value_low", 100000);
  const high = md.getNumber("value_high", 2000000);
  const v = bankableAnnualValue;

  const s = v <= low ? 0 : v >= high ? 100 : ((v - low) / (high - low)) * 100;
  return clamp(Math.round(s), 0, 100);
}

/**
 * ROI score (0-100) based on NET payback years (impl / (value - run)).
 * Uses linear mapping between payback_best and payback_worst.
 * Guardrail: if net annual benefit <= 0 -> 0.
 * Supports blended ROI: core vs optional via roi_core_weight (default 0.7).
 */
export function roiScoreNetBlended(
  impl: number,
  runAnnual: number,
  coreAnnualValue: number,
  optionalAnnualValue: number,
  md: Masterdata,
): number {
  const best = md.getNumber("payback_best", 0.5);
  const worst = md.getNumber("payback_worst", 3);
  const w = md.getNumber("roi_core_weight", 0.7);

  const netCore = coreAnnualValue - runAnnual;
  const netOpt = optionalAnnualValue - runAnnual;

  const pbCore = impl > 0 && netCore > 0 ? impl / netCore : null;
  const pbOpt = impl > 0 && netOpt > 0 ? impl / netOpt : null;

  const scoreFromPayback = (p: number | null): number => {
    if (p === null) return 40; // unknown ROI slightly unattractive; tune in masterdata if desired
    if (p <= best) return 100;
    if (p >= worst) return 0;
    return clamp(Math.round(((worst - p) / (worst - best)) * 100), 0, 100);
  };

  const sCore =
    pbCore === null && pbOpt === null ? 0 : scoreFromPayback(pbCore);
  const sOpt = pbCore === null && pbOpt === null ? 0 : scoreFromPayback(pbOpt);

  // If both net benefits <=0, return 0.
  if (netCore <= 0 && netOpt <= 0) return 0;

  return clamp(Math.round(w * sCore + (1 - w) * sOpt), 0, 100);
}

/**
 * Main calculator. Mirrors the sheet logic:
 * - annual_txn = volume (assumed monthly) * 12
 * - labor_cost_annual = fte_count * salary * (1 + benefits/100)
 * - efficiency_gain_pct = (coverage/100) * efficiencyFactor
 * - annual_labor_savings = labor_cost_annual * efficiency_gain_pct
 * - annual_error_savings = error_cost_per_txn * annual_txn * incidence * reduction, capped by criticality % of labor savings
 * - annual_attrition_savings = optional (toggle) conservative model (can be 0 if you keep feature off)
 * - annual_value_optional = labor + (toggle error) + (toggle attrition)
 * - annual_value (bankable/base) = labor + capped error? (set policy below)
 * - payback_years = impl / (annual_value_optional - run) (net)
 * - roi_pct = (annual_value_optional - run)/impl *100
 * - process_aci = wf*feas + wv*value + wr*roi
 */
export function calculateProcess(
  process: ProcessDetails,
  resolved: ResolvedInputs,
  md: Masterdata,
  toggles: ScenarioToggles,
  bankableFirstAci = true,
): ProcessCalculations {
  const volume = n0(process.volume, 0); // monthly assumption
  const annual_txn = Math.max(0, volume * 12);

  const fte = n0(process.fte_count, 0);
  const labor_cost_annual =
    fte * resolved.res_salary_annual * (1 + resolved.res_benefits_pct / 100);
  const cost_per_txn = annual_txn > 0 ? labor_cost_annual / annual_txn : 0;

  const eff = efficiencyFactor(resolved.res_automation_type, md);
  const efficiency_gain_pct = (resolved.res_auto_coverage_pct / 100) * eff;

  const annual_labor_savings = labor_cost_annual * efficiency_gain_pct;

  // Error savings: incidence + reduction + cap.
  const incidencePct = md.getNumber("default_error_incidence_pct", 5);
  const inc = clamp(incidencePct, 0, 100) / 100;
  const red = errorReductionFactor(resolved.res_automation_type, md);
  const raw_error = resolved.res_error_cost_per_txn * annual_txn * inc * red;

  const crit = n0(process.criticality, 3);
  const capPct =
    crit >= 5
      ? md.getNumber("error_cap_pct_c5", 1.0)
      : crit >= 4
        ? md.getNumber("error_cap_pct_c4", 0.5)
        : md.getNumber("error_cap_pct_c1_3", 0.25);

  const cap_val = capPct * annual_labor_savings;
  const annual_error_savings = Math.min(raw_error, cap_val);

  // Attrition savings (optional). Conservative, avoids double counting by scaling with residual manual work.
  let annual_attrition_savings = 0;
  if (toggles.include_attrition_savings) {
    const ar = md.getNumber("default_attrition_rate_pct", 20) / 100;
    const acp = md.getNumber("default_attrition_cost_pct_of_salary", 30) / 100;
    const rr = md.getNumber("attrition_realization_pct", 50) / 100;
    const residual = 1 - resolved.res_auto_coverage_pct / 100;
    const theoretical = fte * resolved.res_salary_annual * ar * acp * residual;
    annual_attrition_savings = theoretical * rr;
  }

  const annual_value_optional =
    annual_labor_savings +
    (toggles.include_error_savings ? annual_error_savings : 0) +
    (toggles.include_attrition_savings ? annual_attrition_savings : 0);

  // BANKABLE annual value (base). Policy:
  // - Use labor savings only, bankable-first (recommended). Optional can be shown separately.
  const annual_value_bankable = annual_labor_savings;

  // Net payback uses OPTIONAL annual value (scenario) as configured; this matches your dashboard scenario behavior.
  const net_benefit = annual_value_optional - resolved.res_support_cost_annual;
  const payback_years =
    resolved.res_impl_cost > 0 && net_benefit > 0
      ? resolved.res_impl_cost / net_benefit
      : null;
  const roi_pct =
    resolved.res_impl_cost > 0 && net_benefit > 0
      ? (net_benefit / resolved.res_impl_cost) * 100
      : null;

  const feas = feasibilityScore(process, resolved, md);
  const vScore = valueScore(annual_value_bankable, md);

  const rScore = roiScoreNetBlended(
    resolved.res_impl_cost,
    resolved.res_support_cost_annual,
    annual_value_bankable,
    annual_value_optional,
    md,
  );

  const wf = md.getNumber("w_feasibility", 0.4);
  const wv = md.getNumber("w_value", 0.35);
  const wr = md.getNumber("w_roi", 0.25);

  const process_aci = clamp(
    Math.round(feas * wf + vScore * wv + rScore * wr),
    0,
    100,
  );

  return {
    annual_txn,
    labor_cost_annual: round(labor_cost_annual, 2),
    cost_per_txn: round(cost_per_txn, 6),
    efficiency_gain_pct: round(efficiency_gain_pct, 6),
    annual_labor_savings: round(annual_labor_savings, 2),
    annual_error_savings: round(annual_error_savings, 2),
    annual_attrition_savings: round(annual_attrition_savings, 2),
    annual_value_optional: round(annual_value_optional, 2),
    annual_value: round(annual_value_bankable, 2),
    payback_years: payback_years === null ? null : round(payback_years, 9),
    roi_pct: roi_pct === null ? null : round(roi_pct, 2),
    feasibility_score: feas,
    value_score: vScore,
    roi_score: rScore,
    process_aci,
  };
}
