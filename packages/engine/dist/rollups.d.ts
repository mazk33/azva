import { DepartmentRollup, CompanyRollup, ProcessDetails, ProcessCalculations } from "./types";
export declare function rollupDepartments(items: Array<{
    process: ProcessDetails;
    calc: ProcessCalculations;
}>): DepartmentRollup[];
export declare function rollupCompany(company_id: string, items: Array<{
    process: ProcessDetails;
    calc: ProcessCalculations;
}>): CompanyRollup;
//# sourceMappingURL=rollups.d.ts.map