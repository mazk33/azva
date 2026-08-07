export class MasterdataMap {
  private m = new Map<string, string>();

  constructor(items: Array<{ parameter: string; value: string }>) {
    for (const it of items) this.m.set(it.parameter, String(it.value));
  }

  getString(param: string, fallback = ""): string {
    return this.m.get(param) ?? fallback;
  }

  getNumber(param: string, fallback = 0): number {
    const v = this.m.get(param);
    const n = v === undefined ? NaN : Number(v);
    return Number.isFinite(n) ? n : fallback;
  }
}
