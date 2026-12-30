import type { Card, Goal, Installment, Purchase, Recurring, Payment, Tx } from "./types";
import { addMonths, buildInvoices, makeInstallments, round2 } from "./cards.ts";
import { addDays } from "./analytics.ts";
import { occurrences } from "./recurrence.ts";

export type Demo = { recurring: Recurring[]; txs: Tx[]; card: Card; purchases: Purchase[]; installments: Installment[]; payments: Payment[]; goals: Goal[] };
const pad = (n: number) => String(n).padStart(2, "0");

/** 6 meses de uso fictício: salário, aluguel, academia, gastos variados, cartão com parcelas, faturas pagas (uma parcialmente) e metas */
export function buildDemo(today: string, newId: () => string, seed = 7): Demo {
  let s = seed;
  const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const between = (a: number, b: number) => round2(a + rnd() * (b - a));
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const first = addMonths(today.slice(0, 7), -5);
  const day = (m: string, d: number) => `${m}-${pad(d)}`;
  const rday = (m: string) => day(m, 1 + Math.floor(rnd() * 27));

  const rule = (desc: string, value: number, type: "in" | "out", cat: string, d: number): Recurring => ({ id: newId(), desc, value, type, cat, freq: "monthly", start: day(first, d), end: null, last: null, acc: null });
  const recurring = [rule("Salário", 4800, "in", "Salário", 5), rule("Aluguel", 1500, "out", "Moradia", 6), rule("Academia", 119.99, "out", "Lazer", 27)];
  const txs: Tx[] = [];
  for (const r of recurring) {
    const ds = occurrences(r, addDays(today, 60));
    ds.forEach((d) => txs.push({ id: newId(), desc: r.desc, value: r.value, type: r.type, cat: r.cat, date: d, status: d <= today ? "paid" : "pending", due: d, rec: r.id }));
    r.last = ds[ds.length - 1] ?? null;
  }
  const card: Card = { id: newId(), name: "Cartão de teste", closing: 5, due: 12 };
  const purchases: Purchase[] = [];
  const buy = (desc: string, cat: string, total: number, n: number, date: string) => { if (date <= today) purchases.push({ id: newId(), card: card.id, desc, cat, total: round2(total), n, date }); };
  for (let m = first; m <= today.slice(0, 7); m = addMonths(m, 1)) {
    const cash = (desc: string, cat: string, a: number, b: number, type: "in" | "out" = "out", date = rday(m)) => { if (date <= today) txs.push({ id: newId(), desc, value: between(a, b), type, cat, date, status: "paid", due: null, rec: null }); };
    for (let k = 0; k < 4; k++) cash(pick(["Supermercado", "Padaria", "Feira", "Atacadão"]), "Mercado", 55, 260);
    for (let k = 0; k < 3; k++) cash(pick(["Metrô e ônibus", "Aplicativo de transporte", "Combustível"]), "Transporte", 14, 120);
    for (let k = 0; k < 2; k++) cash(pick(["Cinema", "Restaurante", "Show", "Streaming"]), "Lazer", 35, 190);
    cash(pick(["Farmácia", "Presente", "Papelaria"]), "Outros", 30, 160);
    cash("Internet", "Moradia", 99.9, 99.9, "out", day(m, 10));
    if ((Number(m.slice(5)) % 2) === 0) cash("Projeto freelance", "Freelance", 450, 900, "in", day(m, 18));
    buy(pick(["Supermercado", "Restaurante", "Farmácia"]), pick(["Mercado", "Lazer", "Outros"]), between(60, 320), 1, rday(m));
  }
  buy("Notebook", "Outros", 3600, 12, day(first, 12));
  buy("Tênis", "Lazer", 450, 3, day(addMonths(first, 2), 20));
  buy("Celular", "Outros", 2400, 10, day(addMonths(first, 3), 8));
  const installments = purchases.flatMap((p) => makeInstallments(p, card, newId));

  const vencidas = buildInvoices([card], purchases, installments, [], today).filter((i) => i.due < today);
  const payments: Payment[] = vencidas.map((i, k) => ({ id: newId(), card: card.id, month: i.month, amount: k === vencidas.length - 1 ? round2(i.total * 0.6) : i.total, date: i.due }));

  const goal = (name: string, target: number, deadline: string, parts: [number, number][]): Goal => ({ id: newId(), name, target, deadline, contributions: parts.map(([amount, back]) => ({ id: newId(), amount, date: `${addDays(today, -back)}T12:00:00.000Z` })) });
  const goals = [goal("Viagem", 6000, addDays(today, 240), [[500, 120], [500, 90], [500, 60], [500, 30]]), goal("Reserva de emergência", 12000, addDays(today, 365), [[1000, 100], [1500, 70], [800, 15]])];
  return { recurring, txs, card, purchases, installments, payments, goals };
}
