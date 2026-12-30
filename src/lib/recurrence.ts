import type { Recurring } from "./types";

// Datas de uma recorrência até o limite informado que ainda não viraram lançamento
export function occurrences(r: Recurring, until: string): string[] {
  const out: string[] = [];
  const [y0, m0, d0] = r.start.split("-").map(Number);
  for (let k = 0; k < 600; k++) {
    let d: Date;
    if (r.freq === "weekly") d = new Date(Date.UTC(y0, m0 - 1, d0 + 7 * k));
    else {
      const ym = new Date(Date.UTC(y0, m0 - 1 + (r.freq === "yearly" ? 12 * k : k), 1));
      const dim = new Date(Date.UTC(ym.getUTCFullYear(), ym.getUTCMonth() + 1, 0)).getUTCDate();
      d = new Date(Date.UTC(ym.getUTCFullYear(), ym.getUTCMonth(), Math.min(d0, dim)));
    }
    const s = d.toISOString().slice(0, 10);
    if (s > until || (r.end && s > r.end)) break;
    if (!r.last || s > r.last) out.push(s);
  }
  return out;
}
