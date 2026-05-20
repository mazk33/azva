import { CompanyProfile, DepartmentDefaults, Masterdata, ProcessDetails, ResolvedInputs } from "./types";
/**
 * Resolve a field using hierarchy:
 * process override -> company department defaults -> company defaults -> masterdata default
 *
 * Notes:
 * - All % inputs are treated as 0-100.
 * - For enum fields, values are validated/coerced into allowed set where possible.
 */
export declare function resolveInputs(process: ProcessDetails, company: CompanyProfile, deptDefaultsByDept: Map<string, DepartmentDefaults>, masterdata: Masterdata): ResolvedInputs;
//# sourceMappingURL=resolver.d.ts.map