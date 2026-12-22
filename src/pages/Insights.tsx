import { motion } from "framer-motion";
import { EASE } from "../lib/constants";
import { brl } from "../lib/format";
import { useFinance } from "../lib/finance-context";
import { empty } from "../components/ui/Empty";

type Tone = "pos" | "neg" | "warn" | "info";
type Item = { tone: Tone; title: string; text: string };
const COLOR: Record<Tone, string> = { pos: "var(--pos)", neg: "var(--neg)", warn: "var(--warn)", info: "var(--accent)" };
const pct = (a: number, b: number) => Math.round((Math.abs(a - b) / b) * 100);

export default function Insights() {
  const { all, list, income, expense, byCat, prev, budgets, scheduled, month } = useFinance();
  const [y, m] = month.split("-").map(Number);
  const pm = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
  const prevCat = all.filter((t) => t.date.startsWith(pm) && t.type === "out").reduce<Record<string, number>>((o, t) => ({ ...o, [t.cat]: (o[t.cat] || 0) + t.value }), {});
  const items: Item[] = [];

  if (list.length) {
    const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
    if (top && expense > 0) items.push({ tone: "info", title: `${top[0]} é a maior despesa`, text: `${brl(top[1])}, ${Math.round((top[1] / expense) * 100)}% do que você gastou no mês.` });
    if (prev.expense > 0 && expense > 0) {
      const up = expense > prev.expense;
      items.push({ tone: up ? "warn" : "pos", title: up ? "Gastos maiores que no mês anterior" : "Gastos menores que no mês anterior", text: `Você gastou ${pct(expense, prev.expense)}% ${up ? "a mais" : "a menos"} (${brl(expense)} contra ${brl(prev.expense)}).` });
    }
    const rise = Object.entries(byCat).map(([c, v]) => ({ c, v, was: prevCat[c] || 0 })).filter((r) => r.was > 0 && r.v - r.was >= 50 && r.v / r.was >= 1.2).sort((a, b) => b.v - b.was - (a.v - a.was))[0];
    if (rise) items.push({ tone: "warn", title: `${rise.c} subiu bastante`, text: `Passou de ${brl(rise.was)} para ${brl(rise.v)} (+${pct(rise.v, rise.was)}%).` });
    if (income > 0) {
      const rate = Math.round(((income - expense) / income) * 100);
      items.push(rate >= 0 ? { tone: rate >= 20 ? "pos" : "info", title: `Você economizou ${rate}% da renda`, text: `Sobraram ${brl(income - expense)} de ${brl(income)} recebidos.` } : { tone: "neg", title: "Despesas acima da renda", text: `Você gastou ${brl(expense - income)} a mais do que recebeu neste mês.` });
    }
    const now = new Date();
    if (month === now.toLocaleDateString("sv-SE").slice(0, 7) && now.getDate() >= 5 && expense > 0) {
      const days = new Date(y, m, 0).getDate();
      const proj = (expense / now.getDate()) * days;
      items.push({ tone: income - proj < 0 ? "warn" : "info", title: "Projeção para o fim do mês", text: `No ritmo atual você deve gastar cerca de ${brl(proj)}${income ? `, fechando o mês com ${brl(income - proj)}` : ""}.` });
    }
  }
  Object.entries(budgets).forEach(([c, lim]) => {
    const spent = byCat[c] || 0;
    if (spent > lim) items.push({ tone: "neg", title: `Orçamento de ${c} estourado`, text: `${brl(spent)} gastos para um limite de ${brl(lim)}.` });
    else if (spent >= lim * 0.8) items.push({ tone: "warn", title: `${c} perto do limite`, text: `Já usou ${Math.round((spent / lim) * 100)}% do orçamento (${brl(spent)} de ${brl(lim)}).` });
  });
  const today = new Date().toLocaleDateString("sv-SE");
  const late = scheduled.filter((b) => b.type === "out" && b.date < today);
  if (late.length) items.push({ tone: "neg", title: `${late.length} vencimento(s) atrasado(s)`, text: `Total de ${brl(late.reduce((s, b) => s + b.value, 0))} em contas passadas do prazo.` });

  return (
    <div className="space-y-3">
      {items.map((it, i) => (
        <motion.div key={it.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: i * 0.05, ease: EASE }} className="card flex gap-4 p-5">
          <i className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: COLOR[it.tone] }} />
          <div><p className="font-medium">{it.title}</p><p className="mt-0.5 text-sm text-[var(--muted)]">{it.text}</p></div>
        </motion.div>
      ))}
      {items.length === 0 && <div className="card">{empty("Ainda não há dados suficientes neste mês. Lance receitas e despesas para ver análises.")}</div>}
    </div>
  );
}
