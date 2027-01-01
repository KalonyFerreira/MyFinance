import type { Kind, Payment, Tx } from "./types";
import { addMonths, round2 } from "./cards.ts";
import { MONTH_NAMES } from "./constants.ts";

export type Range = { start: string; end: string };
export type Preset = "1" | "3" | "6" | "12" | "custom";
export type Bucket = { label: string; start: string; end: string };

export const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 864e5);
export const lastDay = (ym: string) => new Date(Date.UTC(Number(ym.slice(0, 4)), Number(ym.slice(5)), 0)).toISOString().slice(0, 10);
export const inRange = (d: string, r: Range) => d >= r.start && d <= r.end;

/** Presets terminam no mês escolhido no seletor de período e voltam N meses */
export const rangeFor = (preset: Preset, month: string, custom: Range): Range =>
  preset === "custom" ? custom : { start: `${addMonths(month, 1 - Number(preset))}-01`, end: lastDay(month) };
/** Período imediatamente anterior, com o mesmo número de dias */
export const prevRange = (r: Range): Range => {
  const len = daysBetween(r.start, r.end) + 1, end = addDays(r.start, -1);
  return { start: addDays(end, -(len - 1)), end };
};

/** Até 45 dias: blocos de 7 dias; acima disso: meses */
export function buckets(r: Range): Bucket[] {
  const out: Bucket[] = [];
  if (daysBetween(r.start, r.end) + 1 <= 45) {
    for (let s = r.start; s <= r.end; s = addDays(s, 7)) { const e = addDays(s, 6); out.push({ label: `${s.slice(8)}/${s.slice(5, 7)}`, start: s, end: e > r.end ? r.end : e }); }
    return out;
  }
  const years = r.start.slice(0, 4) !== r.end.slice(0, 4);
  for (let m = r.start.slice(0, 7); m <= r.end.slice(0, 7); m = addMonths(m, 1)) {
    const a = `${m}-01`, b = lastDay(m);
    out.push({ label: MONTH_NAMES[Number(m.slice(5)) - 1] + (years ? `/${m.slice(2, 4)}` : ""), start: a < r.start ? r.start : a, end: b > r.end ? r.end : b });
  }
  return out;
}

export const sumIn = (txs: Tx[], k: Kind) => round2(txs.filter((t) => t.type === k).reduce((s, t) => s + t.value, 0));
export const byCategory = (txs: Tx[], k: Kind) => txs.filter((t) => t.type === k).reduce<Record<string, number>>((m, t) => ({ ...m, [t.cat]: round2((m[t.cat] || 0) + t.value) }), {});

/** Saldo em caixa ao fim de cada dia: lançamentos realizados (sem as despesas do cartão) menos pagamentos de fatura. Nunca passa de hoje. */
export function balanceSeries(txs: Tx[], pays: Payment[], r: Range, today: string) {
  const cash = txs.filter((t) => t.src !== "card" && t.status === "paid");
  const upTo = (d: string) => round2(cash.filter((t) => t.date <= d).reduce((s, t) => s + (t.type === "in" ? t.value : -t.value), 0) - pays.filter((p) => p.date <= d).reduce((s, p) => s + p.amount, 0));
  const end = r.end > today ? today : r.end;
  const out: { date: string; value: number }[] = [];
  for (let date = r.start; date <= end; date = addDays(date, 1)) out.push({ date, value: upTo(date) });
  return out;
}
