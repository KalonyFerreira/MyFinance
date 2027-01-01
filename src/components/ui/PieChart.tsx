import { useState } from "react";
import { motion } from "framer-motion";
import { EASE, catColor } from "../../lib/constants";
import { brl } from "../../lib/format";

/** Rosca interativa: passar o mouse, focar ou tocar destaca a fatia e mostra valor e participação */
export function Pie({ data, total, label }: { data: [string, number][]; total: number; label: string }) {
  const [hot, setHot] = useState<string | null>(null);
  const R = 50, C = 2 * Math.PI * R, gap = data.length > 1 ? 2 : 0;
  const cur = hot ? data.find(([c]) => c === hot) : undefined;
  const lens = data.map(([, v]) => (v / total) * C);
  const bind = (c: string) => ({ onMouseEnter: () => setHot(c), onMouseLeave: () => setHot(null), onFocus: () => setHot(c), onBlur: () => setHot(null), onClick: () => setHot(c) });
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <div className="relative h-44 w-44 shrink-0">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90 overflow-visible">
          <circle cx="60" cy="60" r={R} fill="none" stroke="var(--line)" strokeWidth="13" />
          {data.map(([c], i) => (
            <motion.circle key={c} cx="60" cy="60" r={R} fill="none" stroke={catColor(c)} style={{ cursor: "pointer" }} {...bind(c)}
              initial={{ strokeDasharray: `0.01 ${C}`, strokeDashoffset: 0, strokeWidth: 13 }}
              animate={{ strokeDasharray: `${Math.max(lens[i] - gap, 0.01)} ${C}`, strokeDashoffset: -lens.slice(0, i).reduce((s, l) => s + l, 0), strokeWidth: hot === c ? 17 : 13, opacity: hot && hot !== c ? 0.35 : 1 }}
              transition={{ duration: 0.7, ease: EASE }} />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center"><div><p className="max-w-[6rem] truncate text-xs text-[var(--muted)]">{cur ? cur[0] : label}</p><p className="text-sm font-semibold tabular-nums">{brl(cur ? cur[1] : total)}</p>{cur && <p className="text-xs text-[var(--muted)]">{Math.round((cur[1] / total) * 100)}%</p>}</div></div>
      </div>
      <ul className="min-w-[13rem] flex-1 space-y-0.5">
        {data.map(([c, v]) => (
          <li key={c}><button type="button" {...bind(c)} className={`block w-full rounded-lg px-2 py-1.5 text-sm transition ${hot === c ? "bg-white/10" : ""}`}>
            <span className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2.5"><i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: catColor(c) }} /><span className="truncate">{c}</span></span>
              <span className="shrink-0 tabular-nums">{brl(v)} <span className="text-xs text-[var(--muted)]">{Math.round((v / total) * 100)}%</span></span>
            </span>
            <span className="mt-1 block h-1 overflow-hidden rounded-full bg-white/10"><motion.span className="block h-full rounded-full" style={{ background: catColor(c) }} initial={{ width: 0 }} animate={{ width: `${(v / total) * 100}%` }} transition={{ duration: 0.7, ease: EASE }} /></span>
          </button></li>
        ))}
      </ul>
    </div>
  );
}
