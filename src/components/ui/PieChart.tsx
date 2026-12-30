import { useState } from "react";
import { motion } from "framer-motion";
import { CATS, EASE } from "../../lib/constants";
import { brl } from "../../lib/format";

const col = (c: string) => CATS[c] ?? "#a3a9c2";

/** Rosca interativa: passar o mouse (ou tocar) destaca a fatia e mostra valor e participação */
export function Pie({ data, total, label }: { data: [string, number][]; total: number; label: string }) {
  const [hot, setHot] = useState<string | null>(null);
  const R = 50, C = 2 * Math.PI * R, gap = data.length > 1 ? 1.6 : 0;
  const cur = hot ? data.find(([c]) => c === hot) : undefined;
  let acc = 0;
  const bind = (c: string) => ({ onMouseEnter: () => setHot(c), onMouseLeave: () => setHot(null), onClick: () => setHot(hot === c ? null : c) });
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative h-44 w-44 shrink-0">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle cx="60" cy="60" r={R} fill="none" stroke="var(--line)" strokeWidth="14" />
          {data.map(([c, v]) => {
            const len = (v / total) * C;
            const el = <motion.circle key={c} cx="60" cy="60" r={R} fill="none" stroke={col(c)} style={{ cursor: "pointer" }} {...bind(c)} initial={false} animate={{ strokeDasharray: `${Math.max(len - gap, 0.01)} ${C}`, strokeDashoffset: -acc, strokeWidth: hot === c ? 17 : 14, opacity: hot && hot !== c ? 0.35 : 1 }} transition={{ duration: 0.6, ease: EASE }} />;
            acc += len;
            return el;
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center"><div><p className="max-w-[6rem] truncate text-xs text-[var(--muted)]">{cur ? cur[0] : label}</p><p className="text-sm font-semibold tabular-nums">{brl(cur ? cur[1] : total)}</p>{cur && <p className="text-xs text-[var(--muted)]">{Math.round((cur[1] / total) * 100)}%</p>}</div></div>
      </div>
      <ul className="w-full min-w-0 flex-1 space-y-0.5">
        {data.map(([c, v]) => (
          <li key={c}><button type="button" {...bind(c)} className={`flex w-full items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm transition ${hot === c ? "bg-white/10" : ""}`}>
            <span className="flex min-w-0 items-center gap-2.5"><i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: col(c) }} /><span className="truncate">{c}</span></span>
            <span className="shrink-0 tabular-nums">{brl(v)} <span className="text-xs text-[var(--muted)]">{Math.round((v / total) * 100)}%</span></span>
          </button></li>
        ))}
      </ul>
    </div>
  );
}
