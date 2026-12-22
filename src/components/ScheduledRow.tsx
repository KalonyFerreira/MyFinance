import { motion } from "framer-motion";
import { Pencil, X } from "lucide-react";
import type { Tx } from "../lib/types";
import { CATS, EASE } from "../lib/constants";
import { brl, daysUntil, dateLabel } from "../lib/format";
import { useFinance } from "../lib/finance-context";

export function ScheduledRow({ t }: { t: Tx }) {
  const { settle, del, openEdit } = useFinance();
  const d = daysUntil(t.date);
  const [tone, label] = d < 0 ? ["text-[var(--neg)] bg-[var(--neg)]/15", `Atrasada há ${-d} d`] : d === 0 ? ["text-[var(--warn)] bg-[var(--warn)]/15", "Hoje"] : d <= 3 ? ["text-[var(--warn)] bg-[var(--warn)]/15", `Em ${d} d`] : ["text-[var(--muted)] bg-white/5", `Em ${d} d`];
  const verb = t.type === "in" ? "Receber" : d > 0 ? "Antecipar" : "Pagar";
  const ico = "rounded-lg p-1.5 text-[var(--muted)] hover:bg-white/10 hover:text-white lg:opacity-0 lg:group-hover:opacity-100";
  return (
    <motion.li layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.3, ease: EASE }} className="group flex flex-wrap items-center justify-between gap-3 rounded-2xl px-3 py-3 hover:bg-white/5">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-semibold" style={{ color: CATS[t.cat], background: `${CATS[t.cat]}26` }}>{t.cat[0]}</span>
        <div className="min-w-0"><p className="truncate text-sm font-medium">{t.desc}</p><p className="text-xs text-[var(--muted)]">{t.cat} · {dateLabel(t.date)}{t.rec ? " · recorrente" : ""}</p></div>
      </div>
      <div className="flex items-center gap-2.5">
        <span className={`rounded-full px-2.5 py-1 text-xs ${tone}`}>{label}</span>
        <span className={`text-sm font-medium ${t.type === "in" ? "text-[var(--pos)]" : "text-[var(--neg)]"}`}>{t.type === "in" ? "+" : "−"} {brl(t.value)}</span>
        <button onClick={() => settle(t)} className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium transition hover:bg-white/15 active:scale-95">{verb}</button>
        <button onClick={() => openEdit(t)} aria-label={`Editar ${t.desc}`} className={ico}><Pencil size={15} /></button>
        <button onClick={() => del(t)} aria-label={`Excluir ${t.desc}`} className={ico}><X size={15} /></button>
      </div>
    </motion.li>
  );
}
