import { motion } from "framer-motion";
import { EASE, catColor } from "../../lib/constants";
import { brl } from "../../lib/format";
import { signed } from "./shared";

/** Por categoria: a barra é o período atual e o traço marca onde estava o anterior */
export function Comparison({ names, current, previous, kind }: { names: string[]; current: Record<string, number>; previous: Record<string, number>; kind: "in" | "out" }) {
  const max = Math.max(1, ...names.flatMap((c) => [current[c] || 0, previous[c] || 0]));
  return (
    <ul className="space-y-3.5">
      {names.map((c) => {
        const now = current[c] || 0, was = previous[c] || 0, diff = now - was;
        const good = kind === "out" ? diff < 0 : diff > 0;
        return (
          <li key={c}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-center gap-2"><i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: catColor(c) }} /><span className="truncate">{c}</span></span>
              <span className="shrink-0 tabular-nums">{brl(now)}</span>
            </div>
            <div className="relative">
              <div className="h-2.5 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full" style={{ background: catColor(c) }} initial={{ width: 0 }} animate={{ width: `${(now / max) * 100}%` }} transition={{ duration: 0.7, ease: EASE }} /></div>
              {was > 0 && <motion.i aria-hidden className="absolute -top-1 h-[18px] w-[3px] -translate-x-1/2 rounded-full bg-[var(--text)]" style={{ boxShadow: "0 0 0 2px var(--surface)" }} initial={{ left: 0 }} animate={{ left: `${(was / max) * 100}%` }} transition={{ duration: 0.7, ease: EASE }} />}
            </div>
            <p className="mt-1.5 flex justify-between gap-3 text-xs text-[var(--muted)]">
              <span className="tabular-nums">Antes: {brl(was)}</span>
              <span className={`tabular-nums ${diff === 0 ? "" : good ? "text-[var(--pos)]" : "text-[var(--neg)]"}`}>{diff === 0 ? "sem mudança" : `${signed(diff)}${was ? ` (${Math.round((Math.abs(diff) / was) * 100)}%)` : " · novo"}`}</span>
            </p>
          </li>
        );
      })}
    </ul>
  );
}
