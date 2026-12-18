import { useState } from "react";
import { Download } from "lucide-react";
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
                    <div className="flex gap-2 sm:max-w-xs sm:flex-1"><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar transação" className={FIELD} /><button onClick={exportCsv} aria-label="Exportar CSV" title="Exportar CSV" className="grid w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-[var(--muted)] transition hover:bg-white/15 hover:text-white active:scale-95"><Download size={18} /></button></div>
                    <div className="overflow-x-auto"><Pills items={FILTERS} value={filter} onChange={setFilter} id="filter" /></div>
                  </div>
                  <ul><AnimatePresence initial={false}>{shown.map((t) => <TxRow key={t.id} t={t} />)}</AnimatePresence></ul>
                  {shown.length === 0 && empty("Nada encontrado com esses filtros.")}
                </div>
  );
}
