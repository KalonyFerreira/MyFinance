import type { Card, Installment, Invoice, Payment, Purchase, Tx } from "./types";

export const round2 = (n: number) => Math.round(n * 100) / 100;
const pad = (n: number) => String(n).padStart(2, "0");

export const addMonths = (ym: string, k: number) => {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + k, 1)).toISOString().slice(0, 7);
};
// Compra feita até o dia de fechamento entra na fatura do mês; depois disso, na do mês seguinte
export const invoiceMonthOf = (date: string, closing: number) => (Number(date.slice(8, 10)) <= closing ? date.slice(0, 7) : addMonths(date.slice(0, 7), 1));
export const closingDate = (month: string, closing: number) => `${month}-${pad(closing)}`;
export const dueDate = (month: string, closing: number, due: number) => (due > closing ? `${month}-${pad(due)}` : `${addMonths(month, 1)}-${pad(due)}`);

// Divide o total em centavos; a última parcela absorve a diferença de arredondamento
export const splitAmount = (total: number, n: number) => {
  const cents = Math.round(total * 100), base = Math.floor(cents / n);
  return Array.from({ length: n }, (_, k) => (k < n - 1 ? base : cents - base * (n - 1)) / 100);
};
export const makeInstallments = (p: Purchase, card: Card, newId: () => string): Installment[] =>
  splitAmount(p.total, p.n).map((amount, k) => ({ id: newId(), purchase: p.id, card: card.id, num: k + 1, amount, month: addMonths(invoiceMonthOf(p.date, card.closing), k) }));

// Competência para orçamentos e gráficos: à vista no mês da compra; parcelas no mês da fatura
export const competenceDate = (p: Purchase, i: Installment) => (p.n === 1 ? p.date : `${i.month}-${pad(Math.min(Number(p.date.slice(8, 10)), 28))}`);

// Despesas do cartão como lançamentos de análise: não mexem no saldo
export const chargesFrom = (purchases: Purchase[], installments: Installment[]): Tx[] =>
  installments.flatMap((i) => {
    const p = purchases.find((x) => x.id === i.purchase);
    return p ? [{ id: `c-${i.id}`, desc: p.n > 1 ? `${p.desc} (${i.num}/${p.n})` : p.desc, value: i.amount, type: "out" as const, cat: p.cat, date: competenceDate(p, i), status: "paid" as const, due: null, rec: null, src: "card" as const }] : [];
  });

// Saldo principal: dinheiro que de fato entrou e saiu (lançamentos realizados e pagamentos de fatura)
export const cashBalance = (txs: Tx[], payments: Payment[], today: string) =>
  round2(txs.filter((t) => t.status === "paid" && t.date <= today).reduce((s, t) => s + (t.type === "in" ? t.value : -t.value), 0) - payments.filter((p) => p.date <= today).reduce((s, p) => s + p.amount, 0));

export const projectedBalance = (total: number, scheduled: Tx[], invoices: Invoice[], until: string) =>
  round2(total + scheduled.filter((t) => t.date <= until).reduce((s, t) => s + (t.type === "in" ? t.value : -t.value), 0) - invoices.filter((i) => i.due <= until).reduce((s, i) => s + i.remaining, 0));

export function buildInvoices(cards: Card[], purchases: Purchase[], inst: Installment[], pays: Payment[], today: string): Invoice[] {
  const out: Invoice[] = [];
  for (const card of cards) {
    const open = invoiceMonthOf(today, card.closing);
    for (const month of Array.from(new Set(inst.filter((i) => i.card === card.id).map((i) => i.month))).sort()) {
      const items = inst.filter((i) => i.card === card.id && i.month === month).flatMap((i) => { const p = purchases.find((x) => x.id === i.purchase); return p ? [{ ...i, purchase: p }] : []; });
      const total = round2(items.reduce((s, i) => s + i.amount, 0));
      const payments = pays.filter((p) => p.card === card.id && p.month === month);
      const paid = round2(payments.reduce((s, p) => s + p.amount, 0));
      const remaining = Math.max(round2(total - paid), 0);
      const due = dueDate(month, card.closing, card.due);
      const phase = month < open ? "closed" : month === open ? "open" : "future";
      const state = remaining === 0 ? "paid" : phase === "closed" && due < today ? "overdue" : paid > 0 ? "partial" : phase;
      out.push({ key: `${card.id}:${month}`, card, month, closing: closingDate(month, card.closing), due, total, paid, remaining, phase, state, items, payments });
    }
  }
  return out.sort((a, b) => a.due.localeCompare(b.due));
}
export const canPay = (inv: Invoice, amount: number) => amount > 0 && round2(amount) <= inv.remaining + 0.001;
