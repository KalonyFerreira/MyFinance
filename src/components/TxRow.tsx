import { motion } from "framer-motion";
import type { Tx } from "../lib/types";
import { catColor, EASE } from "../lib/constants";
import { brl, dateLabel } from "../lib/format";
import { RowMenu } from "./RowMenu";
import { useFinance } from "../lib/finance-context";

  export function TxRow({ t }: { t: Tx }) {
  const { del, openEdit } = useFinance();
  return (
    <motion.li key={t.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.3, ease: EASE }}
      className="group flex items-center justify-between rounded-2xl px-3 py-3 transition hover:bg-white/5">
      <div className="flex min-w-0 items-center gap-3">
        <span className="cat-badge grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-semibold" style={{ "--c": catColor(t.cat) } as React.CSSProperties}>{t.cat[0]}</span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{t.desc}</p>
          <p className="text-xs text-[var(--muted)]">{t.cat} · {dateLabel(t.date)}{t.src === "card" ? " · cartão" : ""}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <span className={`shrink-0 whitespace-nowrap text-sm font-semibold tabular-nums ${t.type === "in" ? "text-[var(--pos)]" : "text-[var(--neg)]"}`}>{t.type === "in" ? "+" : "−"} {brl(t.value)}</span>
        {t.src !== "card" ? <RowMenu label={t.desc} onEdit={() => openEdit(t)} onDelete={() => del(t)} /> : <span className="w-8 shrink-0" />}
      </div>
    </motion.li>
  );
}
