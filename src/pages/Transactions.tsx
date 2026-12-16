import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { useFinance } from "../lib/finance-context";
import { empty } from "../components/ui/Empty";
import { TxRow } from "../components/TxRow";
import type { Filter } from "../lib/types";
import { FILTERS } from "../lib/constants";
import { FIELD } from "../components/ui/styles";
import { Pills } from "../components/ui/Pills";

export default function Transactions() {
  const { list, month } = useFinance();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const shown = list.filter((t) => (filter === "all" || t.type === filter) && t.desc.toLowerCase().includes(query.toLowerCase()));
  const exportCsv = () => {
    const rows = [["Data", "Descrição", "Categoria", "Tipo", "Valor"], ...shown.map((t) => [t.date.split("-").reverse().join("/"), t.desc, t.cat, t.type === "in" ? "Receita" : "Despesa", t.value.toFixed(2).replace(".", ",")])];
    const csv = "\uFEFF" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `myfinance-${month}.csv`; a.click(); URL.revokeObjectURL(a.href);
  };
  return (
                <div className="card p-5">
                  <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar transação" className={`${FIELD} max-w-xs`} />
                    <div className="flex items-center gap-3"><Pills items={FILTERS} value={filter} onChange={setFilter} id="filter" /><button onClick={exportCsv} className="rounded-full bg-white/10 px-4 py-1.5 text-sm transition hover:bg-white/15 active:scale-95">Exportar CSV</button></div>
                  </div>
                  <ul><AnimatePresence initial={false}>{shown.map((t) => <TxRow key={t.id} t={t} />)}</AnimatePresence></ul>
                  {shown.length === 0 && empty("Nada encontrado com esses filtros.")}
                </div>
  );
}
