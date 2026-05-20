import { Masterdata, ProcessDetails, ResolvedInputs, ProcessCalculations, ScenarioToggles } from "./types";
/**
 * Feasibility score (0-100)
 * Linear model:
 *  - penalty judgment_pct (0-100)
 *  - penalty exception_pct (0-100) [resolved]
 *  - uplift digitization (0-100)
 *  - uplift integration score
 */
export declare function feasibilityScore(process: ProcessDetails, resolved: ResolvedInputs, md: Masterdata): number;
/**
 * Value score (0-100) based on BANKABLE annual_value (not optional), scaled by value_low/value_high.
 */
export declare function valueScore(bankableAnnualValue: number, md: Masterdata): number;
/**
 * ROI score (0-100) based on NET payback years (impl / (value - run)).
 * Uses linear mapping between payback_best and payback_worst.
 * Guardrail: if net annual benefit <= 0 -> 0.
 * Supports blended ROI: core vs optional via roi_core_weight (default 0.7).
 */
export declare function roiScoreNetBlended(impl: number, runAnnual: number, coreAnnualValue: number, optionalAnnualValue: number, md: Masterdata): number;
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
export declare function calculateProcess(process: ProcessDetails, resolved: ResolvedInputs, md: Masterdata, toggles: ScenarioToggles, bankableFirstAci?: boolean): ProcessCalculations;
//# sourceMappingURL=calculator.d.ts.map