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
  const { list } = useFinance();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const shown = list.filter((t) => (filter === "all" || t.type === filter) && t.desc.toLowerCase().includes(query.toLowerCase()));
  return (
                <div className="card p-5">
                  <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar transação" className={`${FIELD} max-w-xs`} />
                    <Pills items={FILTERS} value={filter} onChange={setFilter} id="filter" />
                  </div>
                  <ul><AnimatePresence initial={false}>{shown.map((t) => <TxRow key={t.id} t={t} />)}</AnimatePresence></ul>
                  {shown.length === 0 && empty("Nada encontrado com esses filtros.")}
                </div>
  );
}
