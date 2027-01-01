import { motion } from "framer-motion";
import type { Tx } from "../lib/types";
import { catColor, EASE } from "../lib/constants";
import { brl, daysUntil, dateLabel } from "../lib/format";
import { useFinance } from "../lib/finance-context";
import { RowMenu } from "./RowMenu";

export function ScheduledRow({ t }: { t: Tx }) {
  const { settle, del, openEdit } = useFinance();
  const d = daysUntil(t.date);
  const [tone, label] = d < 0 ? ["text-[var(--neg)] bg-[var(--neg)]/15", `Atrasada ${-d}d`] : d === 0 ? ["text-[var(--warn)] bg-[var(--warn)]/15", "Hoje"] : d <= 3 ? ["text-[var(--warn)] bg-[var(--warn)]/15", `Em ${d}d`] : ["text-[var(--muted)] bg-white/5", `Em ${d}d`];
  const verb = t.type === "in" ? "Receber" : d > 0 ? "Antecipar" : "Pagar";
  return (
    <motion.li layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.3, ease: EASE }} className="border-b border-[var(--line)] px-1 py-3.5 last:border-0">
      <div className="flex items-center gap-3">
        <span className="cat-badge grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-semibold" style={{ "--c": catColor(t.cat) } as React.CSSProperties}>{t.cat[0]}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{t.desc}</p>
          <p className="truncate text-xs text-[var(--muted)]">{t.cat} · {dateLabel(t.date)}{t.rec ? " · recorrente" : ""}</p>
        </div>
        <span className={`shrink-0 whitespace-nowrap text-sm font-semibold tabular-nums ${t.type === "in" ? "text-[var(--pos)]" : "text-[var(--neg)]"}`}>{t.type === "in" ? "+" : "−"} {brl(t.value)}</span>
      </div>
      <div className="mt-2.5 flex items-center gap-2 pl-[52px]">
        <span className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${tone}`}>{label}</span>
        <button onClick={() => settle(t)} className="shrink-0 whitespace-nowrap rounded-full border border-[var(--line)] bg-white/5 px-3.5 py-1 text-xs font-medium transition hover:bg-white/10 active:scale-95">{verb}</button>
        <div className="ml-auto"><RowMenu label={t.desc} onEdit={() => openEdit(t)} onDelete={() => del(t)} /></div>
      </div>
    </motion.li>
  );
}
