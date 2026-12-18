import { motion } from "framer-motion";
import { Pencil } from "lucide-react";
import type { Tx } from "../lib/types";
import { CATS, EASE } from "../lib/constants";
import { brl, dateLabel } from "../lib/format";
import { useFinance } from "../lib/finance-context";

  export function TxRow({ t }: { t: Tx }) {
  const { del, openEdit } = useFinance();
  return (
    <motion.li key={t.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.3, ease: EASE }}
      className="group flex items-center justify-between rounded-2xl px-3 py-3 transition hover:bg-white/5">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border text-sm font-semibold" style={{ color: CATS[t.cat], borderColor: `${CATS[t.cat]}99`, background: `${CATS[t.cat]}1f`, boxShadow: `0 0 14px -5px ${CATS[t.cat]}` }}>{t.cat[0]}</span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{t.desc}</p>
          <p className="text-xs text-[var(--muted)]">{t.cat} · {dateLabel(t.date)}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className={`text-sm font-medium ${t.type === "in" ? "text-[var(--pos)]" : "text-[var(--neg)]"}`}>{t.type === "in" ? "+" : "−"} {brl(t.value)}</span>
        <button onClick={() => openEdit(t)} aria-label={`Editar ${t.desc}`} className="rounded-lg px-2 py-1 text-[var(--muted)] transition hover:bg-white/10 hover:text-white focus:opacity-100 lg:opacity-0 lg:group-hover:opacity-100"><Pencil size={15} /></button>
        <button onClick={() => del(t)} aria-label={`Excluir ${t.desc}`} className="rounded-lg px-2 py-1 text-[var(--muted)] lg:opacity-0 transition hover:bg-white/10 hover:text-white focus:opacity-100 lg:group-hover:opacity-100">✕</button>
      </div>
    </motion.li>
  );
}
