import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Download } from "lucide-react";
import type { Filter, Tx } from "../lib/types";
import { FILTERS } from "../lib/constants";
import { brl } from "../lib/format";
import { useFinance } from "../lib/finance-context";
import { FIELD } from "../components/ui/styles";
import { Pills } from "../components/ui/Pills";
import { TxRow } from "../components/TxRow";
import { ScheduledRow } from "../components/ScheduledRow";
import { empty } from "../components/ui/Empty";

type Status = "all" | "paid" | "pending";
const STATUS: [Status, string][] = [["all", "Todas"], ["paid", "Realizadas"], ["pending", "Futuras"]];
const WINDOWS: [string, string][] = [["10", "10 dias"], ["30", "30 dias"], ["90", "90 dias"], ["all", "Tudo"]];
const ymd = (n: number) => new Date(Date.now() + n * 864e5).toLocaleDateString("sv-SE");

export default function Transactions() {
  const { list, scheduled, month, payments, cards } = useFinance();
  const [status, setStatus] = useState<Status>("all");
  const [type, setType] = useState<Filter>("all");
  const [win, setWin] = useState("10");
  const [query, setQuery] = useState("");
  const limit = win === "all" ? "9999-12-31" : ymd(Number(win));
  const match = (t: Tx) => (type === "all" || t.type === type) && t.desc.toLowerCase().includes(query.toLowerCase());
  const paid = status === "pending" ? [] : list.filter(match);
  const future = status === "paid" ? [] : scheduled.filter((t) => t.date <= limit && match(t));
  const expected = future.filter((t) => t.type === "in").reduce((s, t) => s + t.value, 0);
  const due = future.filter((t) => t.type === "out").reduce((s, t) => s + t.value, 0);

  const exportCsv = () => {
    const rows = [["Data", "Descrição", "Categoria", "Tipo", "Situação", "Valor"], ...[...future, ...paid].map((t) => [t.date.split("-").reverse().join("/"), t.desc, t.cat, t.type === "in" ? "Receita" : "Despesa", t.status === "paid" ? "Realizada" : "Futura", t.value.toFixed(2).replace(".", ",")])];
    const csv = "\uFEFF" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `myfinance-${month}.csv`; a.click(); URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3">
        <div className="flex gap-2 sm:max-w-sm">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar transação" className={FIELD} />
          <button onClick={exportCsv} aria-label="Exportar CSV" title="Exportar CSV" className="grid w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-[var(--muted)] transition hover:bg-white/15 hover:text-white active:scale-95"><Download size={18} /></button>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="overflow-x-auto"><Pills items={STATUS} value={status} onChange={setStatus} id="status" /></div>
          {status !== "paid" && <div className="overflow-x-auto"><Pills items={WINDOWS} value={win} onChange={setWin} id="window" /></div>}
          <div className="overflow-x-auto"><Pills items={FILTERS} value={type} onChange={setType} id="filter" /></div>
        </div>
      </div>

      {status !== "paid" && (
        <div className="card p-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium">Futuras</p>
            <p className="text-xs text-[var(--muted)]">Receitas previstas <span className="font-medium text-[var(--pos)]">{brl(expected)}</span> · despesas pendentes <span className="font-medium text-[var(--neg)]">{brl(due)}</span></p>
          </div>
          <ul><AnimatePresence initial={false}>{future.map((t) => <ScheduledRow key={t.id} t={t} />)}</AnimatePresence></ul>
          {future.length === 0 && empty("Nenhum lançamento futuro neste período.")}
        </div>
      )}
      {status !== "pending" && (
        <div className="card p-5">
          <p className="mb-2 text-sm font-medium">Realizadas</p>
          <ul><AnimatePresence initial={false}>{paid.map((t) => <TxRow key={t.id} t={t} />)}</AnimatePresence></ul>
          {paid.length === 0 && empty("Nada encontrado neste mês.")}
          {type !== "in" && payments.filter((p) => p.date.startsWith(month)).length > 0 && (
            <div className="mt-3 border-t border-[var(--line)] pt-3">
              <p className="mb-1 text-xs text-[var(--muted)]">Pagamentos de fatura (saem do saldo, mas não contam como despesa)</p>
              <ul className="space-y-1 text-sm">{payments.filter((p) => p.date.startsWith(month)).map((p) => <li key={p.id} className="flex justify-between gap-3"><span className="truncate">Fatura {cards.find((c) => c.id === p.card)?.name} · {p.month.split("-").reverse().join("/")}</span><span className="shrink-0 text-[var(--neg)]">− {brl(p.amount)}</span></li>)}</ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
