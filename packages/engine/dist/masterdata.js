export class MasterdataMap {
    m = new Map();
    constructor(items) {
        for (const it of items)
            this.m.set(it.parameter, String(it.value));
    }
    getString(param, fallback = "") {
        return this.m.get(param) ?? fallback;
    }
    getNumber(param, fallback = 0) {
        const v = this.m.get(param);
        const n = v === undefined ? NaN : Number(v);
        return Number.isFinite(n) ? n : fallback;
    }
}
