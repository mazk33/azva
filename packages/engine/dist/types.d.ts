export type AutomationType = "RPA" | "HIL" | "ML";
export type IntegrationReady = "Y" | "Partial" | "N";
export type EvidenceSourceType = "baseline" | "user" | "system_extract" | "estimate";
export interface EvidenceField {
    source: EvidenceSourceType;
    note?: string;
}
export type EvidenceMap = Record<string, EvidenceField>;
export interface CompanyProfile {
    company_id: string;
    company_name: string;
    assessment_date?: string;
    assessor?: string;
    region_name?: string;
    public_consent?: boolean;
    salary_annual?: number;
    benefits_pct?: number;
    exception_pct?: number;
    error_cost_per_txn?: number;
    automation_type?: AutomationType;
    auto_coverage_pct?: number;
    impl_cost?: number;
    support_cost_annual?: number;
    impl_time_weeks?: number;
    include_error_savings?: "Y" | "N";
    include_attrition_savings?: "Y" | "N";
    overall_input_confidence?: string;
    note?: string;
}
export interface DepartmentDefaults {
    company_id: string;
    department: string;
    salary_annual?: number;
    benefits_pct?: number;
    exception_pct?: number;
    error_cost_per_txn?: number;
    automation_type?: AutomationType;
    auto_coverage_pct?: number;
    impl_cost?: number;
    support_cost_annual?: number;
    impl_time_weeks?: number;
}
export interface ProcessDetails {
    company_id: string;
    department: string;
    process_id: string;
    process_name: string;
    process_category?: string;
    criticality?: number;
    volume?: number;
    frequency?: string;
    avg_time_min?: number;
    fte_count?: number;
    judgment_pct?: number;
    digitization?: number;
    integration_ready?: IntegrationReady;
    salary_annual?: number;
    benefits_pct?: number;
    exception_pct?: number;
    error_cost_per_txn?: number;
    automation_type?: AutomationType;
    auto_coverage_pct?: number;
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
    value: string;
    unit?: string;
    notes?: string;
}
export interface Masterdata {
    getNumber(param: string, fallback?: number): number;
    getString(param: string, fallback?: string): string;
}
export interface ResolvedInputs {
    company_id: string;
    department: string;
    process_id: string;
    res_salary_annual: number;
    res_benefits_pct: number;
    res_exception_pct: number;
    res_error_cost_per_txn: number;
    res_automation_type: AutomationType;
    res_auto_coverage_pct: number;
    res_impl_cost: number;
    res_support_cost_annual: number;
    res_impl_time_weeks: number;
}
export interface ProcessCalculations {
    annual_txn: number;
    labor_cost_annual: number;
    cost_per_txn: number;
    efficiency_gain_pct: number;
    annual_labor_savings: number;
    annual_error_savings: number;
    annual_attrition_savings: number;
    annual_value_optional: number;
    annual_value: number;
    payback_years: number | null;
    roi_pct: number | null;
    feasibility_score: number;
    value_score: number;
    roi_score: number;
    process_aci: number;
}
export interface ScenarioToggles {
    include_error_savings: boolean;
    include_attrition_savings: boolean;
}
export interface DepartmentRollup {
    department: string;
    process_count: number;
    total_annual_value: number;
    weighted_aci_by_value: number;
    weighted_aci_by_labor?: number;
}
export interface CompanyRollup {
    company_id: string;
    company_aci_weighted_by_value: number;
    total_annual_value: number;
    total_impl_cost: number;
    total_run_cost: number;
    process_count: number;
}
export interface ValuationInputs {
    ebitda0: number;
    multiple0: number;
    tax_pct?: number;
    horizon_years: number;
    confidence_factor: number;
    ramp: number[];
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
export interface ResolverContext {
    company: CompanyProfile;
    deptDefaultsByDept: Map<string, DepartmentDefaults>;
    masterdata: Masterdata;
}
//# sourceMappingURL=types.d.ts.map