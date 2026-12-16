import { useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { useFinance } from "../lib/finance-context";
import { empty } from "../components/ui/Empty";
import { TxRow } from "../components/TxRow";
import { CATS } from "../lib/constants";
import { brl } from "../lib/format";
import { Money } from "../components/ui/Money";
import { Tilt } from "../components/ui/Tilt";
import { Donut } from "../components/ui/Donut";

const delta = (cur: number, prev: number) => (prev ? `${cur >= prev ? "+" : "−"}${Math.round((Math.abs(cur - prev) / prev) * 100)}% vs mês anterior` : "Sem dados do mês anterior");

export default function Overview() {
  const nav = useNavigate();
  const { list, income, expense, byCat, prev, total, bills } = useFinance();
  const upcoming = bills.filter((b) => !b.paid).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 3);
  const donutData = Object.entries(byCat);
  return (
                <>
                  <section className="mb-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Tilt className="card bg-gradient-to-br from-white/10 to-white/[0.03] p-5">
                      <p className="text-sm text-[var(--muted)]">Saldo do mês</p>
                      <p className="mt-2 text-3xl font-semibold"><Money value={income - expense} /></p>
                      <p className="mt-2 text-xs text-[var(--muted)]">{income ? `Você gastou ${Math.round((expense / income) * 100)}% das receitas` : "Sem receitas neste mês"}</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">Saldo total: {brl(total)}</p>
                    </Tilt>
                    <div className="card p-5"><p className="text-sm text-[var(--muted)]">Receitas</p><p className="mt-2 text-3xl font-semibold text-[var(--pos)]"><Money value={income} /></p><p className="mt-2 text-xs text-[var(--muted)]">{delta(income, prev.income)}</p></div>
                    <div className="card p-5"><p className="text-sm text-[var(--muted)]">Despesas</p><p className="mt-2 text-3xl font-semibold text-[var(--neg)]"><Money value={expense} /></p><p className="mt-2 text-xs text-[var(--muted)]">{delta(expense, prev.expense)}</p></div>
                  </section>
                  <section className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                    <div className="card lg:col-span-2 flex flex-col items-center p-5">
                      <p className="mb-4 self-start text-sm text-[var(--muted)]">Despesas por categoria</p>
                      {donutData.length ? (
                        <>
                          <div className="relative h-44 w-44">
                            <Donut data={donutData} />
                            <div className="absolute inset-0 grid place-items-center text-center"><div><p className="text-xs text-[var(--muted)]">Total</p><p className="text-sm font-semibold"><Money value={expense} /></p></div></div>
                          </div>
                          <ul className="mt-5 w-full space-y-2 text-sm">
                            {donutData.map(([c, v]) => (
                              <li key={c} className="flex items-center justify-between"><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full" style={{ background: CATS[c] }} />{c}</span><span className="text-[var(--muted)]">{brl(v)}</span></li>
                            ))}
                          </ul>
                        </>
                      ) : empty("Sem despesas neste mês.")}
                    </div>
                    <div className="card lg:col-span-3 p-5">
                      <div className="mb-2 flex items-center justify-between"><p className="text-sm text-[var(--muted)]">Últimas transações</p><button onClick={() => nav("/transacoes")} className="text-xs text-[var(--accent)] hover:underline">Ver todas</button></div>
                      <ul><AnimatePresence initial={false}>{list.slice(0, 5).map((t) => <TxRow key={t.id} t={t} />)}</AnimatePresence></ul>
                      {list.length === 0 && empty("Nenhuma transação neste mês. Pressione N para criar a primeira.")}
                    </div>
                  </section>
                  <section className="card mt-4 p-5">
        <div className="mb-2 flex items-center justify-between"><p className="text-sm text-[var(--muted)]">Próximos vencimentos</p><button onClick={() => nav("/vencimentos")} className="text-xs text-[var(--accent)] hover:underline">Ver todos</button></div>
        {upcoming.length ? (
          <ul>{upcoming.map((b) => <li key={b.id} className="flex items-center justify-between py-2 text-sm"><span>{b.desc}</span><span className="text-[var(--muted)]">{b.due.split("-").reverse().join("/")} · {brl(b.value)}</span></li>)}</ul>
        ) : empty("Nenhum vencimento pendente.")}
      </section>
    </>
  );
}
