import { ValuationInputs, ValuationOutput, ValuationYearRow } from "./types";

/**
 * EBITDA multiple bridge with ramp + confidence.
 * Incremental EBITDA (net) each year:
 *  - benefit = bankableAnnualValue * confidence * ramp
 *  - subtract run cost each year
 *  - subtract impl cost only in year 1
 */
export function valuationBridge(
  inputs: ValuationInputs,
  bankableAnnualValue: number,
  implOneTime: number,
  runAnnual: number,
): ValuationOutput {
  const ev_today = inputs.ebitda0 * inputs.multiple0;

  const rows: ValuationYearRow[] = [];
  let cumInvest = 0;
  let cumNet = 0;

  for (let i = 0; i < inputs.horizon_years; i++) {
    const year = i + 1;
    const ramp = inputs.ramp[i] ?? (i === 0 ? 0.4 : i === 1 ? 0.8 : 1.0);

    const benefit = bankableAnnualValue * inputs.confidence_factor * ramp;
    const invest = (year === 1 ? implOneTime : 0) + runAnnual;

    const incremental_ebitda_net = benefit - invest;

    const ev_modeled =
      (inputs.ebitda0 + incremental_ebitda_net) * inputs.multiple0;
    const delta_ev = ev_modeled - ev_today;

    cumInvest += invest;
    cumNet += incremental_ebitda_net;

    rows.push({
      year,
      ramp,
      incremental_ebitda_net,
      ev_modeled,
      delta_ev,
      cumulative_investment: cumInvest,
      cumulative_net_benefit: cumNet,
    });
  }

  return { ev_today, rows };
}
