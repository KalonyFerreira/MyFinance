import { balanceSeries, buckets, byCategory, inRange, prevRange, rangeFor, sumIn } from "../src/lib/analytics.ts";
import { cashBalance, chargesFrom, makeInstallments } from "../src/lib/cards.ts";

let fail = 0;
const eq = (a: unknown, b: unknown, name: string) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) fail++; console.log(ok ? "OK  " : "FAIL", name, ok ? "" : JSON.stringify(a)); };
let n = 0; const id = () => `i${++n}`;

eq(rangeFor("3", "2026-12", { start: "", end: "" }), { start: "2026-10-01", end: "2026-12-31" }, "preset de 3 meses termina no mês escolhido");
eq(rangeFor("1", "2027-02", { start: "", end: "" }), { start: "2027-02-01", end: "2027-02-28" }, "preset de 1 mês (fevereiro)");
eq(prevRange({ start: "2026-10-01", end: "2026-12-31" }), { start: "2026-07-01", end: "2026-09-30" }, "período anterior tem o mesmo tamanho");
eq(buckets({ start: "2026-12-01", end: "2026-12-31" }).map((b) => b.label), ["01/12", "08/12", "15/12", "22/12", "29/12"], "mês vira blocos de 7 dias");
eq(buckets({ start: "2026-11-01", end: "2027-01-31" }).map((b) => b.label), ["Nov/26", "Dez/26", "Jan/27"], "vários meses (atravessa o ano)");

const tx = (date: string, type: "in" | "out", value: number, cat = "Mercado") => ({ id: id(), desc: "x", value, type, cat, date, status: "paid" as const, due: null, rec: null });
const card = { id: "k", name: "Nu", closing: 5, due: 12 };
const p = { id: "p", card: "k", desc: "TV", cat: "Lazer", total: 300, n: 3, date: "2026-11-20" };
const inst = makeInstallments(p, card, id);
const charges = chargesFrom([p], inst);
const all = [tx("2026-11-01", "in", 1000, "Salário"), tx("2026-11-10", "out", 100), tx("2026-12-02", "out", 50), ...charges];
const pay = { id: "pg", card: "k", month: "2026-12", amount: 100, date: "2026-12-12" };

const nov = all.filter((t) => inRange(t.date, { start: "2026-11-01", end: "2026-11-30" }));
eq([sumIn(nov, "in"), sumIn(nov, "out")], [1000, 100], "novembro: só o lançamento; a 1ª parcela (compra após o fechamento) cai na fatura de dezembro");
const dez = all.filter((t) => inRange(t.date, { start: "2026-12-01", end: "2026-12-31" }));
eq(sumIn(dez, "out"), 150, "dezembro: lançamento (50) + 1ª parcela do cartão (100)");
eq(byCategory(all, "out"), { Mercado: 150, Lazer: 300 }, "categorias somam cada valor uma vez");
const series = balanceSeries(all, [pay], { start: "2026-11-01", end: "2027-03-31" }, "2026-12-20");
const at = (d: string) => series.find((s) => s.date === d)?.value;
eq([at("2026-11-30"), at("2026-12-20")], [900, 750], "saldo: ignora compras no cartão, desconta o pagamento da fatura e para em hoje");
eq([series.length, series[0].date, series[series.length - 1].date], [50, "2026-11-01", "2026-12-20"], "um ponto por dia, do início do período até hoje");
eq([at("2026-11-09"), at("2026-11-10"), at("2026-12-11"), at("2026-12-12")], [1000, 900, 850, 750], "o saldo muda exatamente no dia do lançamento e do pagamento");
eq(series[series.length - 1].value, cashBalance(all.filter((t) => t.src !== "card"), [pay], "2026-12-31"), "série e saldo principal usam a mesma regra");
eq(balanceSeries(all, [], { start: "2027-02-01", end: "2027-03-01" }, "2026-12-20"), [], "período totalmente futuro não inventa saldo");
console.log(fail ? `\n${fail} teste(s) falharam` : "\nTodos os testes passaram");
process.exit(fail ? 1 : 0);
