import { dueDate, buildInvoices, cashBalance, canPay, chargesFrom, makeInstallments, projectedBalance, splitAmount } from "../src/lib/cards.ts";

let fail = 0;
const ok = (c: boolean, name: string, extra = "") => { if (!c) fail++; console.log(c ? "OK  " : "FAIL", name, extra); };
const eq = (a: unknown, b: unknown, name: string) => ok(JSON.stringify(a) === JSON.stringify(b), name, JSON.stringify(a));
let n = 0; const id = () => `id${++n}`;

const card = { id: "k1", name: "Nubank", closing: 5, due: 12 };
const mk = (desc: string, total: number, parcelas: number, date: string, cat = "Mercado") => ({ id: id(), card: "k1", desc, cat, total, n: parcelas, date });
const A = mk("Mercado à vista", 200, 1, "2026-12-03");          // até o fechamento: fatura de dezembro
const B = mk("Notebook", 1000, 10, "2026-12-20", "Lazer");       // depois do fechamento: 1ª parcela em janeiro
const C = mk("Tênis", 100, 3, "2026-12-28", "Outros");           // 33,33 + 33,33 + 33,34
const D = mk("Farmácia à vista", 50, 1, "2026-12-28", "Mercado"); // à vista após fechamento
const purchases = [A, B, C, D];
const inst = purchases.flatMap((p) => makeInstallments(p, card, id));
const today = "2026-12-30";

eq(splitAmount(100, 3), [33.33, 33.33, 33.34], "divisão em centavos fecha o total");
eq(splitAmount(1000, 10).reduce((s, x) => s + x, 0), 1000, "10 parcelas somam o total");
const inv = buildInvoices([card], purchases, inst, [], today);
const get = (m: string) => inv.find((i) => i.month === m)!;
eq(inv.map((i) => i.month).slice(0, 4), ["2026-12", "2027-01", "2027-02", "2027-03"], "faturas atravessam a virada do ano");
eq([get("2026-12").total, get("2027-01").total, get("2027-02").total, get("2027-03").total], [200, 183.33, 133.33, 133.34], "totais por fatura (à vista + parcelas)");
eq(get("2027-10").total, 100, "última parcela do notebook em outubro/2027");
eq([get("2026-12").due, get("2027-01").due, dueDate("2026-12", 25, 5)], ["2026-12-12", "2027-01-12", "2027-01-05"], "vencimento no mesmo mês ou no seguinte, conforme o fechamento");
eq([get("2026-12").state, get("2027-01").state, get("2027-02").state], ["overdue", "open", "future"], "fatura vencida, aberta e futura");

// análises (gráficos e orçamentos): competência, sem duplicar
const charges = chargesFrom(purchases, inst);
const month = (m: string, cat?: string) => charges.filter((t) => t.date.startsWith(m) && (!cat || t.cat === cat)).reduce((s, t) => s + t.value, 0);
eq([month("2026-12"), month("2026-12", "Mercado")], [250, 250], "dezembro: à vista (200 + 50) entra no mês da compra");
eq(Math.round(month("2027-01") * 100) / 100, 133.33, "janeiro: só parcelas (100 + 33,33); à vista não repete");
eq(Math.round(charges.reduce((s, t) => s + t.value, 0) * 100) / 100, 1350, "soma das despesas do cartão = soma das compras (sem duplicar)");
eq(charges.length, 1 + 10 + 3 + 1, "uma despesa por à vista e uma por parcela");

// saldo principal
const cash = [{ id: "s", desc: "Salário", value: 5000, type: "in" as const, cat: "Salário", date: "2026-12-05", status: "paid" as const, due: null, rec: null }];
eq(cashBalance(cash, [], today), 5000, "compras no cartão não reduzem o saldo");
const jan = get("2027-01");
ok(canPay(jan, 100) && !canPay(jan, 0) && !canPay(jan, 183.34), "validação de valor do pagamento");
const p1 = { id: "p1", card: "k1", month: "2027-01", amount: 100, date: today };
let inv2 = buildInvoices([card], purchases, inst, [p1], today);
const j2 = () => inv2.find((i) => i.month === "2027-01")!;
eq([j2().remaining, j2().state], [83.33, "partial"], "pagamento parcial deixa o restante em aberto");
eq(cashBalance(cash, [p1], today), 4900, "saldo cai só pelo valor pago");
const p2 = { id: "p2", card: "k1", month: "2027-01", amount: 83.33, date: today };
inv2 = buildInvoices([card], purchases, inst, [p1, p2], today);
eq([j2().remaining, j2().state], [0, "paid"], "quitação integral");
eq(cashBalance(cash, [p1, p2], today), 4816.67, "saldo final = 5000 - 183,33, sem pagar duas vezes");
eq(Math.round(month("2027-01") * 100) / 100, 133.33, "pagar a fatura não altera as despesas do mês");
ok(!canPay(j2(), 1), "fatura quitada não aceita novo pagamento");
const od = buildInvoices([card], purchases, inst, [{ id: "p3", card: "k1", month: "2026-12", amount: 120, date: today }], today).find((i) => i.month === "2026-12")!;
eq([od.remaining, od.state], [80, "overdue"], "fatura vencida com pagamento parcial segue atrasada");
// fatura vencida
const late = buildInvoices([card], purchases, inst, [], "2027-01-20").find((i) => i.month === "2026-12")!;
eq(late.state, "overdue", "fatura fechada e vencida sem pagamento fica atrasada");
// projeção: soma só faturas que vencem na janela
const proj = projectedBalance(5000, [{ ...cash[0], type: "out" as const, value: 120, status: "pending" as const, date: "2026-12-28" }], buildInvoices([card], purchases, inst, [], today), "2027-01-19");
eq(proj, 4496.67, "projeção desconta despesas futuras e faturas que vencem na janela");
console.log(fail ? `\n${fail} teste(s) falharam` : "\nTodos os testes passaram");
process.exit(fail ? 1 : 0);