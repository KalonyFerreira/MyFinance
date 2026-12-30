import { buildDemo } from "../src/lib/demo.ts";
import { buildInvoices, cashBalance } from "../src/lib/cards.ts";
import { occurrences } from "../src/lib/recurrence.ts";
import { passwordIssues, passwordScore } from "../src/lib/password.ts";

let fail = 0;
const ok = (c: boolean, name: string, extra = "") => { if (!c) fail++; console.log(c ? "OK  " : "FAIL", name, extra); };
const eq = (a: unknown, b: unknown, name: string) => ok(JSON.stringify(a) === JSON.stringify(b), name, JSON.stringify(a));

const r = (o: object) => ({ freq: "monthly", start: "2026-01-31", end: null, last: null, ...o }) as never;
eq(occurrences(r({}), "2026-04-30"), ["2026-01-31", "2026-02-28", "2026-03-31", "2026-04-30"], "recorrência mensal no dia 31 ajusta ao fim do mês");
eq(occurrences(r({ last: "2026-02-28" }), "2026-04-30"), ["2026-03-31", "2026-04-30"], "não repete o que já foi gerado");
eq(occurrences(r({ freq: "weekly", start: "2026-12-19" }), "2027-01-09"), ["2026-12-19", "2026-12-26", "2027-01-02", "2027-01-09"], "semanal atravessa o ano");

let n = 0; const id = () => `d${++n}`;
const today = "2026-12-27";
const d = buildDemo(today, id);
const paid = d.txs.filter((t) => t.status === "paid"), pend = d.txs.filter((t) => t.status === "pending");
ok(paid.every((t) => t.date <= today) && pend.every((t) => t.date > today), "pagos até hoje; pendentes só no futuro");
ok(new Set(d.txs.filter((t) => t.rec).map((t) => `${t.rec}|${t.due}`)).size === d.txs.filter((t) => t.rec).length, "sem vencimento duplicado por recorrência");
ok(pend.length >= 3 && pend.every((t) => t.date <= "2027-02-25"), "recorrências geram futuros dentro de 60 dias", String(pend.length));
ok(new Set(d.txs.map((t) => t.id)).size === d.txs.length, "ids únicos");
for (const p of d.purchases) {
  const sum = Math.round(d.installments.filter((i) => i.purchase === p.id).reduce((s, i) => s + i.amount, 0) * 100) / 100;
  if (sum !== p.total) { fail++; console.log("FAIL parcelas não somam o total de", p.desc, sum, p.total); }
}
console.log("OK   todas as parcelas somam o total da compra (" + d.purchases.length + " compras)");
const inv = buildInvoices([d.card], d.purchases, d.installments, d.payments, today);
ok(d.payments.every((p) => { const i = inv.find((x) => x.month === p.month)!; return p.amount <= i.total; }), "nenhum pagamento acima da fatura");
ok(inv.some((i) => i.state === "paid") && inv.some((i) => i.state === "overdue" || i.state === "partial"), "há faturas pagas e uma parcial", inv.map((i) => i.state).join(","));
ok(inv.some((i) => i.month > "2027-06"), "parcelas atravessam meses e anos");
const saldo = cashBalance(d.txs, d.payments, today);
ok(saldo > 0, "saldo em caixa final positivo", String(saldo));
ok(new Set(d.recurring.map((x) => x.id)).size === 3 && d.recurring.every((x) => x.last), "3 recorrências com último gerado");

eq(passwordIssues("abc"), ["pelo menos 8 caracteres", "um número"], "senha curta sem número");
eq(passwordIssues("12345678"), ["uma letra", "não ser uma senha muito comum"], "só números e comum");
eq(passwordIssues("Meu-cofre-2027"), [], "senha aceita");
ok(passwordScore("Meu-cofre-2027") === 3 && passwordScore("abcd1234") === 1, "medidor de força");
console.log(fail ? `\n${fail} teste(s) falharam` : "\nTodos os testes passaram");
process.exit(fail ? 1 : 0);
