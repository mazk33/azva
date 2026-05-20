import { ValuationInputs, ValuationOutput } from "./types";
/**
 * EBITDA multiple bridge with ramp + confidence.
 * Incremental EBITDA (net) each year:
 *  - benefit = bankableAnnualValue * confidence * ramp
 *  - subtract run cost each year
 *  - subtract impl cost only in year 1
 */
export declare function valuationBridge(inputs: ValuationInputs, bankableAnnualValue: number, implOneTime: number, runAnnual: number): ValuationOutput;
//# sourceMappingURL=valuation.d.ts.map