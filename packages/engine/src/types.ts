// =========================
// PRIZM types (v0.1)
// =========================

export type AutomationType = "RPA" | "HIL" | "ML";
export type IntegrationReady = "Y" | "Partial" | "N";

export type EvidenceSourceType = "baseline" | "user" | "system_extract" | "estimate";

export interface EvidenceField {
  source: EvidenceSourceType;
  note?: string;
}

export type EvidenceMap = Record<string, EvidenceField>;

export interface CompanyProfile {
  company_id: string;           // "1312"
  company_name: string;
  assessment_date?: string;     // ISO
  assessor?: string;
  region_name?: string;
  public_consent?: boolean;

  // company-level defaults (optional)
  salary_annual?: number;
  benefits_pct?: number;        // 0-100
  exception_pct?: number;       // 0-100
  error_cost_per_txn?: number;
  automation_type?: AutomationType;
  auto_coverage_pct?: number;   // 0-100
  impl_cost?: number;
  support_cost_annual?: number;
  impl_time_weeks?: number;

  // scenario toggles (assessment settings also may override)
  include_error_savings?: "Y" | "N";
  include_attrition_savings?: "Y" | "N";

  overall_input_confidence?: string;
  note?: string;
}

export interface DepartmentDefaults {
  company_id: string;
  department: string;
  salary_annual?: number;
  benefits_pct?: number;        // 0-100
  exception_pct?: number;       // 0-100
  error_cost_per_txn?: number;
  automation_type?: AutomationType;
  auto_coverage_pct?: number;   // 0-100
  impl_cost?: number;
  support_cost_annual?: number;
  impl_time_weeks?: number;
}

export interface ProcessDetails {
  company_id: string;
  department: string;
  process_id: string;           // FIN-001
  process_name: string;

  process_category?: string;
  criticality?: number;         // 1-5
  volume?: number;              // monthly assumed in current model
  frequency?: string;           // e.g. Monthly
  avg_time_min?: number;
  fte_count?: number;

  judgment_pct?: number;        // 0-100
  digitization?: number;        // 0-100
  integration_ready?: IntegrationReady;

  // optional overrides (hierarchy)
  salary_annual?: number;
  benefits_pct?: number;        // 0-100
  exception_pct?: number;       // 0-100
  error_cost_per_txn?: number;
  automation_type?: AutomationType;
  auto_coverage_pct?: number;   // 0-100
  impl_cost?: number;
  support_cost_annual?: number;
  impl_time_weeks?: number;

  process_desc?: string;
  assumptions?: string;
  data_source?: string;

  evidence?: EvidenceMap;
}

export interface MasterdataItem {
  category?: string;
  parameter: string;
  value: string;               // store raw; parse per parameter
  unit?: string;
  notes?: string;
}

// Convenient parsed masterdata access
export interface Masterdata {
  getNumber(param: string, fallback?: number): number;
  getString(param: string, fallback?: string): string;
}

// Resolved Inputs (hierarchy resolution output)
export interface ResolvedInputs {
  company_id: string;
  department: string;
  process_id: string;

  res_salary_annual: number;
  res_benefits_pct: number;        // 0-100
  res_exception_pct: number;       // 0-100
  res_error_cost_per_txn: number;
  res_automation_type: AutomationType;
  res_auto_coverage_pct: number;   // 0-100
  res_impl_cost: number;
  res_support_cost_annual: number;
  res_impl_time_weeks: number;
}

// Calculation outputs (matches your Calculations CSV columns)
export interface ProcessCalculations {
  annual_txn: number;
  labor_cost_annual: number;
  cost_per_txn: number;

  efficiency_gain_pct: number;     // 0-1
  annual_labor_savings: number;

  annual_error_savings: number;     // capped logic applied
  annual_attrition_savings: number; // optional module if enabled

  annual_value_optional: number;    // scenario value (AD in your sheet)
  annual_value: number;             // bankable/base value

  payback_years: number | null;     // net, based on annual_value_optional - run (or base depending on policy)
  roi_pct: number | null;

  feasibility_score: number;        // 0-100
  value_score: number;              // 0-100
  roi_score: number;                // 0-100
  process_aci: number;              // 0-100
}

export interface ScenarioToggles {
  include_error_savings: boolean;
  include_attrition_savings: boolean;
}

// Rollups
export interface DepartmentRollup {
  department: string;
  process_count: number;
  total_annual_value: number;       // base or scenario (choose)
  weighted_aci_by_value: number;    // value-weighted
  weighted_aci_by_labor?: number;   // optional
}

export interface CompanyRollup {
  company_id: string;
  company_aci_weighted_by_value: number;
  total_annual_value: number;
  total_impl_cost: number;
  total_run_cost: number;
  process_count: number;
}

// Valuation bridge inputs/outputs
export interface ValuationInputs {
  ebitda0: number;
  multiple0: number;
  tax_pct?: number;                // optional
  horizon_years: number;
  confidence_factor: number;       // derived from ACI mapping or user override
  ramp: number[];                  // e.g. [0.4,0.8,1.0]
}

export interface ValuationYearRow {
  year: number;
  ramp: number;
  incremental_ebitda_net: number;
  ev_modeled: number;
  delta_ev: number;
  cumulative_investment: number;
  cumulative_net_benefit: number;
}

export interface ValuationOutput {
  ev_today: number;
  rows: ValuationYearRow[];
}

// =========================
// Engine interfaces
// =========================

export interface ResolverContext {
  company: CompanyProfile;
  deptDefaultsByDept: Map<string, DepartmentDefaults>;
  masterdata: Masterdata;
  // baseline packs can be added later:
  // baseline: BaselinePackResolver
}