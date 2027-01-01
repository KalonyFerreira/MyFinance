import { useCallback, useRef, useState } from "react";
import { motion } from "framer-motion";
import { EASE } from "../../lib/constants";
import { brl } from "../../lib/format";
import { FloatingTip } from "./FloatingTip";
import { compact, signed, step, ticks, useOutside, useWidth } from "./shared";

export type Bar = { label: string; title: string; inc: number; exp: number };
const PAD = { top: 14, right: 4, bottom: 26, left: 62 };

/** Coluna com o topo arredondado e a base reta. O formato dos comandos é sempre o mesmo, então a altura anima. */
const column = (x: number, w: number, base: number, h: number) => {
  const r = Math.min(5, w / 2, h), top = base - h;
  return `M${x} ${base} L${x} ${top + r} Q${x} ${top} ${x + r} ${top} L${x + w - r} ${top} Q${x + w} ${top} ${x + w} ${top + r} L${x + w} ${base} Z`;
};

/** Colunas de receitas e/ou despesas. Com `share`, o tooltip mostra a participação no total e o maior valor fica em destaque. */
export function BarChart({ data, showIn, showOut, share = false, ariaLabel }: { data: Bar[]; showIn: boolean; showOut: boolean; share?: boolean; ariaLabel: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState<number | null>(null);
  const width = useWidth(box);
  useOutside(box, useCallback(() => setHot(null), []));

  const n = data.length;
  const H = width < 420 ? 210 : 250;
  const plotW = Math.max(1, width - PAD.left - PAD.right), plotH = H - PAD.top - PAD.bottom;
  const series = [
    { key: "inc" as const, name: "Receitas", color: "var(--pos)", on: showIn },
    { key: "exp" as const, name: "Despesas", color: "var(--neg)", on: showOut },
  ].filter((s) => s.on);
  const yt = ticks(0, Math.max(1, ...data.flatMap((d) => series.map((s) => d[s.key]))));
  const max = yt[yt.length - 1];
  const band = plotW / Math.max(1, n);
  const bw = Math.max(3, Math.min(28, (band * 0.68 - 2 * (series.length - 1)) / Math.max(1, series.length)));
  const group = series.length * bw + 2 * Math.max(0, series.length - 1);
  const center = (i: number) => PAD.left + band * (i + 0.5);
  const base = PAD.top + plotH;
  const every = Math.max(1, Math.ceil(34 / band)); // rótulos do eixo sem se sobrepor

  const total = data.reduce((s, d) => s + d.inc + d.exp, 0);
  const peak = share ? data.reduce((best, d, i) => (d.inc + d.exp > data[best].inc + data[best].exp ? i : best), 0) : -1;
  const i = hot === null ? null : Math.min(hot, n - 1);
  const d = i === null ? null : data[i];
  const top = d ? base - (Math.max(0, ...series.map((s) => d[s.key])) / max) * plotH : 0;

  const pointAt = (clientX: number) => setHot(Math.max(0, Math.min(n - 1, Math.floor((clientX - box.current!.getBoundingClientRect().left - PAD.left) / band))));
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return setHot(null);
    const to = step(e.key, i ?? n - 1, n);
    if (to === null) return;
    e.preventDefault();
    setHot(to);
  };

  return (
    <div ref={box} className="relative w-full touch-pan-y select-none" style={{ height: H }} tabIndex={0} role="group" aria-label={`${ariaLabel}. Use as setas para percorrer as colunas.`}
      onPointerMove={(e) => pointAt(e.clientX)} onPointerDown={(e) => pointAt(e.clientX)} onPointerLeave={(e) => { if (e.pointerType === "mouse") setHot(null); }} onKeyDown={onKey} onBlur={() => setHot(null)}>
      {width > 0 && (
        <svg width={width} height={H} className="block overflow-visible" aria-hidden>
          {yt.map((v) => (
            <g key={v}>
              <line x1={PAD.left} x2={width - PAD.right} y1={base - (v / max) * plotH} y2={base - (v / max) * plotH} stroke="var(--line)" strokeDasharray={v === 0 ? undefined : "3 5"} />
              <text x={PAD.left - 8} y={base - (v / max) * plotH + 3.5} textAnchor="end" fontSize="11" fill="var(--muted)" className="tabular-nums">{compact.format(v)}</text>
            </g>
          ))}
          {i !== null && <rect x={PAD.left + band * i} y={PAD.top} width={band} height={plotH} rx="8" fill="var(--muted)" opacity="0.1" />}
          {data.map((item, k) => (
            <g key={k} opacity={i !== null && i !== k ? 0.45 : share && i === null && k !== peak ? 0.7 : 1} style={{ transition: "opacity .2s" }}>
              {series.map((s, j) => {
                const x = center(k) - group / 2 + j * (bw + 2);
                return <motion.path key={s.key} fill={s.color} initial={{ d: column(x, bw, base, 0) }} animate={{ d: column(x, bw, base, (item[s.key] / max) * plotH) }} transition={{ duration: 0.7, ease: EASE }} />;
              })}
              {k % every === 0 && <text x={center(k)} y={H - 6} textAnchor="middle" fontSize="11" fill={k === peak ? "var(--text)" : "var(--muted)"} fontWeight={k === peak ? 600 : 400}>{item.label}</text>}
            </g>
          ))}
        </svg>
      )}
      {d && i !== null && (
        <FloatingTip x={center(i)} y={top} width={width} height={H} gap={group / 2 + 8}>
          <p className="text-[11px] text-[var(--muted)]">{d.title}</p>
          {series.map((s) => (
            <p key={s.key} className="flex items-center justify-between gap-4 text-xs"><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.name}</span><b className="tabular-nums">{brl(d[s.key])}</b></p>
          ))}
          {series.length === 2 && <p className="mt-1 flex justify-between gap-4 border-t border-[var(--line)] pt-1 text-xs"><span className="text-[var(--muted)]">Resultado</span><b className={`tabular-nums ${d.inc - d.exp < 0 ? "text-[var(--neg)]" : "text-[var(--pos)]"}`}>{signed(d.inc - d.exp)}</b></p>}
          {share && total > 0 && <p className="text-[11px] text-[var(--muted)]">{Math.round(((d.inc + d.exp) / total) * 100)}% do total</p>}
        </FloatingTip>
      )}
      <p className="sr-only" aria-live="polite">{d ? `${d.title}: ${series.map((s) => `${s.name} ${brl(d[s.key])}`).join(", ")}` : ""}</p>
    </div>
  );
}
