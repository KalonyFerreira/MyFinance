import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Search, SlidersHorizontal } from "lucide-react";
import type { Filter, Tx } from "../lib/types";
import { EASE, FILTERS } from "../lib/constants";
import { brl } from "../lib/format";
import { useFinance } from "../lib/finance-context";
import { usePrefs } from "../lib/prefs";
import { useMedia } from "../lib/useMedia";
import { FIELD } from "../components/ui/styles";
import { Pills } from "../components/ui/Pills";
import { ScrollRow } from "../components/ui/ScrollRow";
import { Stat } from "../components/ui/Stat";
import { TxRow } from "../components/TxRow";
import { ScheduledRow } from "../components/ScheduledRow";
import { empty } from "../components/ui/Empty";

type Status = "all" | "paid" | "pending";
const STATUS: [Status, string][] = [["all", "Todas"], ["paid", "Realizadas"], ["pending", "Futuras"]];
const WINDOWS: [string, string][] = [["10", "10d"], ["30", "30d"], ["90", "90d"], ["all", "Tudo"]];
const ymd = (n: number) => new Date(Date.now() + n * 864e5).toLocaleDateString("sv-SE");

export default function Transactions() {
  const { list, scheduled, month, payments, cards } = useFinance();
  const { days } = usePrefs();
  const desktop = useMedia("(min-width: 1024px)");
  const [status, setStatus] = useState<Status>("all");
  const [type, setType] = useState<Filter>("all");
  const [win, setWin] = useState(String(days));
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const limit = win === "all" ? "9999-12-31" : ymd(Number(win));
  const match = (t: Tx) => (type === "all" || t.type === type) && t.desc.toLowerCase().includes(query.toLowerCase());
  const paid = status === "pending" ? [] : list.filter(match);
  const future = status === "paid" ? [] : scheduled.filter((t) => t.date <= limit && match(t));
  const expected = future.filter((t) => t.type === "in").reduce((s, t) => s + t.value, 0);
  const due = future.filter((t) => t.type === "out").reduce((s, t) => s + t.value, 0);
  const monthPayments = type === "in" ? [] : payments.filter((p) => p.date.startsWith(month));
  const active = (status !== "paid" && win !== String(days) ? 1 : 0) + (type !== "all" ? 1 : 0);

  const exportCsv = () => {
    const rows = [["Data", "Descrição", "Categoria", "Tipo", "Situação", "Valor"], ...[...future, ...paid].map((t) => [t.date.split("-").reverse().join("/"), t.desc, t.cat, t.type === "in" ? "Receita" : "Despesa", t.status === "paid" ? "Realizada" : "Futura", t.value.toFixed(2).replace(".", ",")])];
    const csv = "\uFEFF" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `myfinance-${month}.csv`; a.click(); URL.revokeObjectURL(a.href);
  };

  const filters = (
    <div className="space-y-4">
      {status !== "paid" && <div><p className="mb-2 text-xs text-[var(--muted)]">Período dos lançamentos futuros</p><ScrollRow><Pills items={WINDOWS} value={win} onChange={setWin} id="window" /></ScrollRow></div>}
      <div><p className="mb-2 text-xs text-[var(--muted)]">Tipo</p><ScrollRow><Pills items={FILTERS} value={type} onChange={setType} id="filter" /></ScrollRow></div>
      <div className="flex items-center justify-between pt-1">
        <button onClick={() => { setWin(String(days)); setType("all"); }} className="rounded-full px-4 py-2 text-sm text-[var(--muted)] hover:bg-white/10">Limpar</button>
        <button onClick={() => setOpen(false)} className="btn-glow px-6 py-2 text-sm">Concluir</button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar transação" className={`${FIELD} pl-10`} />
        </div>
        <button onClick={exportCsv} aria-label="Exportar CSV" title="Exportar CSV" className="grid w-11 shrink-0 place-items-center rounded-xl border border-[var(--line)] bg-white/5 text-[var(--muted)] transition hover:bg-white/10 hover:text-[var(--text)] active:scale-95"><Download size={18} /></button>
      </div>

      <div className="flex items-center justify-between gap-3">
        <ScrollRow><Pills items={STATUS} value={status} onChange={setStatus} id="status" /></ScrollRow>
        <div className="relative shrink-0">
          <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-white/5 px-4 py-2 text-sm font-medium transition hover:bg-white/10">
            <SlidersHorizontal size={16} />Filtros
            {active > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[var(--accent)] px-1 text-[11px] font-semibold text-[var(--accent-ink)]">{active}</span>}
          </button>
          <AnimatePresence>
            {open && (
              <>
                <div className="fixed inset-0 z-[35] bg-black/30 lg:bg-transparent" onClick={() => setOpen(false)} />
                <motion.div initial={desktop ? { opacity: 0, y: -6 } : { y: "100%" }} animate={desktop ? { opacity: 1, y: 0 } : { y: 0 }} exit={desktop ? { opacity: 0, y: -6 } : { y: "100%" }} transition={{ duration: 0.3, ease: EASE }}
                  className={desktop ? "sheet absolute right-0 z-40 mt-2 w-80 rounded-2xl p-5" : "sheet fixed inset-x-0 bottom-0 z-40 rounded-t-3xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"}>
                  {!desktop && <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20" />}
                  <p className="mb-4 text-sm font-medium">Filtros</p>
                  {filters}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {status !== "paid" && (
        <>
          <div className="grid grid-cols-2 gap-3"><Stat label="Receitas previstas" amount={expected} tone="text-[var(--pos)]" /><Stat label="Despesas pendentes" amount={due} tone="text-[var(--neg)]" /></div>
          <div className="card p-5">
            <p className="mb-1 text-sm font-medium">Futuras <span className="font-normal text-[var(--muted)]">· {future.length}</span></p>
            <ul><AnimatePresence initial={false}>{future.map((t) => <ScheduledRow key={t.id} t={t} />)}</AnimatePresence></ul>
            {future.length === 0 && empty("Nenhum lançamento futuro neste período.")}
          </div>
        </>
      )}
      {status !== "pending" && (
        <div className="card p-5">
          <p className="mb-1 text-sm font-medium">Realizadas <span className="font-normal text-[var(--muted)]">· {paid.length}</span></p>
          <ul><AnimatePresence initial={false}>{paid.map((t) => <TxRow key={t.id} t={t} />)}</AnimatePresence></ul>
          {paid.length === 0 && empty("Nada encontrado neste mês.")}
          {monthPayments.length > 0 && (
            <div className="mt-3 border-t border-[var(--line)] pt-3">
              <p className="mb-1.5 text-xs text-[var(--muted)]">Pagamentos de fatura (saem do saldo, mas não contam como despesa)</p>
              <ul className="space-y-1 text-sm">{monthPayments.map((p) => <li key={p.id} className="flex justify-between gap-3"><span className="truncate">Fatura {cards.find((c) => c.id === p.card)?.name} · {p.month.split("-").reverse().join("/")}</span><span className="shrink-0 tabular-nums text-[var(--neg)]">− {brl(p.amount)}</span></li>)}</ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
