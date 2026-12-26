import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CreditCard, FileText, Plus, TrendingDown, TrendingUp } from "lucide-react";
import { CATS, EASE } from "../lib/constants";
import { brl } from "../lib/format";
import { useFinance } from "../lib/finance-context";
import { empty } from "../components/ui/Empty";
import { TxRow } from "../components/TxRow";
import { ScheduledRow } from "../components/ScheduledRow";
import { BigMoney, Money } from "../components/ui/Money";
import { Tilt } from "../components/ui/Tilt";
import { Donut } from "../components/ui/Donut";
import { usePrefs } from "../lib/prefs";

const STAGGER = { hide: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } } };
const RISE = { hide: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } } };
const delta = (cur: number, prev: number) => (prev ? `${cur >= prev ? "+" : "−"}${Math.round((Math.abs(cur - prev) / prev) * 100)}% vs mês anterior` : "");

export default function Overview() {
  const nav = useNavigate();
  const pref = usePrefs();
  const { list, income, expense, byCat, prev, total, projected, scheduled, invoices, setModalOpen, month } = useFinance();
  const monthName = new Date(Number(month.slice(0, 4)), Number(month.slice(5)) - 1, 1).toLocaleDateString("pt-BR", { month: "long" });
  const net = income - expense;
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const in10 = new Date(Date.now() + pref.days * 864e5).toLocaleDateString("sv-SE");
  const next = scheduled.filter((t) => t.date <= in10).slice(0, 5);
  const dueInvoices = invoices.filter((i) => i.remaining > 0 && i.due <= in10);
  const shortcuts: [string, typeof FileText, string][] = [["Extrato", FileText, "/transacoes"], ["Pagamentos", CreditCard, "/pagamentos"]];
  const stat = (label: string, Icon: typeof TrendingUp, tone: string, value: number, d: string) => (
    <div className="card flex flex-col justify-between p-4 lg:p-5">
      <p className="flex items-center gap-2 text-sm text-[var(--muted)]"><Icon size={16} className={tone} />{label}</p>
      <div><p className={`mt-3 text-xl font-semibold lg:text-3xl ${tone}`}><Money value={value} /></p>{d && <p className="mt-1 text-xs text-[var(--muted)]">{d}</p>}</div>
    </div>
  );

  return (
    <motion.div className="flex flex-col gap-3 lg:gap-4" variants={STAGGER} initial="hide" animate="show">
      <motion.section variants={RISE} className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Tilt className="hero col-span-2 rounded-[26px] p-5">
          <p className="text-sm text-[var(--muted)]">Saldo atual</p>
          <p className="mt-1 text-4xl font-semibold tracking-tight"><BigMoney value={total} /></p>
          <span className={`mt-3 inline-flex rounded-lg px-2.5 py-1 text-xs font-medium ${net >= 0 ? "bg-[var(--pos)]/15 text-[var(--pos)]" : "bg-[var(--neg)]/15 text-[var(--neg)]"}`}>{net >= 0 ? "+" : "−"} {brl(Math.abs(net))} em {monthName}</span>
          <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-white/5 px-3 py-2 text-sm"><span className="text-[var(--muted)]">Saldo projetado · 30 dias</span><span className="font-semibold"><Money value={projected} /></span></div>
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--line)] pt-4 lg:hidden">
            <button onClick={() => setModalOpen(true)} className="btn-glow inline-flex items-center gap-1.5 px-4 py-2.5 text-sm"><Plus size={16} />Nova transação</button>
            {shortcuts.map(([label, Icon, to]) => (
              <button key={label} onClick={() => nav(to)} className="flex flex-col items-center gap-1 text-[11px] text-[var(--muted)] active:scale-95"><Icon size={20} strokeWidth={1.6} />{label}</button>
            ))}
          </div>
        </Tilt>
        {stat("Receitas", TrendingUp, "text-[var(--pos)]", income, delta(income, prev.income))}
        {stat("Despesas", TrendingDown, "text-[var(--neg)]", expense, delta(expense, prev.expense))}
      </motion.section>

      <motion.section variants={RISE} style={{ order: pref.dueFirst ? 2 : 1 }} className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
        <div className="card p-5">
          <p className="text-sm font-medium">Despesas por categoria</p>
          {cats.length ? (
            <div className="mt-4 flex items-center gap-5">
              <div className="relative h-32 w-32 shrink-0 sm:h-40 sm:w-40">
                <Donut data={cats} />
                <div className="absolute inset-0 grid place-items-center text-center"><div><p className="text-[10px] text-[var(--muted)] sm:text-xs">Total</p><p className="text-xs font-semibold sm:text-sm"><Money value={expense} /></p></div></div>
              </div>
              <ul className="min-w-0 flex-1 space-y-2.5">
                {cats.map(([c, v]) => (
                  <li key={c} className="flex items-center justify-between gap-3 text-sm">
                    <span className="flex min-w-0 items-center gap-2.5"><i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: CATS[c] }} /><span className="truncate">{c}</span></span>
                    <span className="shrink-0 font-medium">{brl(v)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : empty("Sem despesas neste mês.")}
        </div>

        <div className={`card p-5 ${pref.latestFirst ? "order-first" : ""}`}>
          <div className="mb-2 flex items-center justify-between"><p className="text-sm font-medium">Últimas transações</p><button onClick={() => nav("/transacoes")} className="text-xs text-[var(--accent)] hover:underline">Ver todas</button></div>
          <ul><AnimatePresence initial={false}>{list.slice(0, 5).map((t) => <TxRow key={t.id} t={t} />)}</AnimatePresence></ul>
          {list.length === 0 && empty("Nenhuma transação neste mês.")}
        </div>
      </motion.section>

      <motion.section variants={RISE} style={{ order: pref.dueFirst ? 1 : 2 }} className="card p-5">
        <div className="mb-2 flex items-center justify-between"><p className="text-sm font-medium">Próximos lançamentos</p><button onClick={() => nav("/transacoes")} className="text-xs text-[var(--accent)] hover:underline">Ver todos</button></div>
        <ul><AnimatePresence initial={false}>{next.map((t) => <ScheduledRow key={t.id} t={t} />)}</AnimatePresence></ul>
        {dueInvoices.length > 0 && (
          <ul className="mt-1">{dueInvoices.map((i) => (
            <li key={i.key} className="flex items-center justify-between gap-3 rounded-2xl px-3 py-3 text-sm hover:bg-white/5">
              <span className="min-w-0"><span className="block truncate font-medium">Fatura {i.card.name}</span><span className="text-xs text-[var(--muted)]">vence {i.due.split("-").reverse().join("/")}{i.state === "overdue" ? " · atrasada" : ""}</span></span>
              <span className="flex shrink-0 items-center gap-3"><span className="font-medium text-[var(--neg)]">− {brl(i.remaining)}</span><button onClick={() => nav("/pagamentos", { state: { tab: 1 } })} className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/15">Pagar</button></span>
            </li>))}</ul>
        )}
        {next.length === 0 && dueInvoices.length === 0 && empty("Nenhum lançamento previsto nos próximos 10 dias.")}
      </motion.section>
    </motion.div>
  );
}
