import { useCallback, useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { EASE, MONTH_NAMES } from "../../lib/constants";
import { brl } from "../../lib/format";
import { FloatingTip } from "./FloatingTip";
import { compact, signed, step, ticks, useOutside, useWidth } from "./shared";

type Point = { date: string; value: number };
const PAD = { top: 14, right: 12, bottom: 26, left: 62 };
const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const dm = (d: string) => `${d.slice(8)}/${d.slice(5, 7)}`;
const my = (d: string) => `${MONTH_NAMES[Number(d.slice(5, 7)) - 1]}/${d.slice(2, 4)}`;
const full = (d: string) => `${WEEKDAYS[new Date(`${d}T00:00:00`).getDay()]}, ${d.slice(8)} ${MONTH_NAMES[Number(d.slice(5, 7)) - 1].toLowerCase()} ${d.slice(0, 4)}`;
/** Evolução do saldo dia a dia, desenhada no tamanho real da tela (sem esticar o SVG).
 *  Mouse e toque percorrem os dias; no teclado, setas, Home, End e Esc. */
export function BalanceChart({ data }: { data: Point[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState<number | null>(null);
  const width = useWidth(box);
  useOutside(box, useCallback(() => setHot(null), []));
  const uid = useId().replace(/:/g, "");

  const n = data.length;
  const H = width < 420 ? 210 : 250;
  const plotW = Math.max(1, width - PAD.left - PAD.right), plotH = H - PAD.top - PAD.bottom;
  const values = data.map((p) => p.value);
  const yt = ticks(Math.min(0, ...values), Math.max(0, ...values));
  const lo = yt[0], span = yt[yt.length - 1] - lo || 1;
  const x = (i: number) => PAD.left + (n === 1 ? plotW / 2 : (i / (n - 1)) * plotW);
  const y = (v: number) => PAD.top + plotH - ((v - lo) / span) * plotH;
  const line = data.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join("");
  const area = `${line}L${x(n - 1).toFixed(1)} ${y(0).toFixed(1)}L${x(0).toFixed(1)} ${y(0).toFixed(1)}Z`;

  const count = Math.min(n, Math.max(2, Math.floor(plotW / 58)));
  const xt = n === 1 ? [0] : Array.from(new Set(Array.from({ length: count }, (_, k) => Math.round((k * (n - 1)) / (count - 1)))));
  const label = n > 300 ? my : dm;

  const i = hot === null ? null : Math.min(hot, n - 1);
  const p = i === null ? null : data[i];
  const dayDelta = i === null || i === 0 ? 0 : data[i].value - data[i - 1].value;
  const end = data[n - 1];

  const pointAt = (clientX: number) => {
    const r = box.current!.getBoundingClientRect();
    setHot(Math.max(0, Math.min(n - 1, Math.round(((clientX - r.left - PAD.left) / plotW) * (n - 1)))));
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return setHot(null);
    const to = step(e.key, i ?? n - 1, n);
    if (to === null) return;
    e.preventDefault();
    setHot(to);
  };

  const signature = `${data[0].date}|${end.date}|${end.value}`;
  const glide = { duration: 0.12, ease: "easeOut" as const };

  return (
    <div
      ref={box}
      className="relative w-full touch-pan-y select-none"
      style={{ height: H }}
      tabIndex={0}
      role="group"
      aria-label={`Evolução do saldo de ${full(data[0].date)} (${brl(data[0].value)}) a ${full(end.date)} (${brl(end.value)}). Use as setas para percorrer os dias.`}
      onPointerMove={(e) => pointAt(e.clientX)}
      onPointerDown={(e) => pointAt(e.clientX)}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setHot(null); }}
      onKeyDown={onKey}
      onBlur={() => setHot(null)}
    >
      {width > 0 && (
        <svg width={width} height={H} className="block overflow-visible" aria-hidden>
          <defs>
            <linearGradient id={`${uid}-fill`} x1="0" y1={PAD.top} x2="0" y2={PAD.top + plotH} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="var(--accent)" stopOpacity="0.34" />
              <stop offset="1" stopColor="var(--accent)" stopOpacity="0.02" />
            </linearGradient>
            <clipPath id={`${uid}-reveal`}>
              <motion.rect key={signature} x="0" y="0" height={H} initial={{ width: 0 }} animate={{ width: width + 8 }} transition={{ duration: 0.9, ease: EASE }} />
            </clipPath>
          </defs>
          {yt.map((v) => (
            <g key={v}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(v)} y2={y(v)} stroke={v === 0 && lo < 0 ? "var(--muted)" : "var(--line)"} strokeDasharray={v === 0 ? undefined : "3 5"} />
              <text x={PAD.left - 8} y={y(v) + 3.5} textAnchor="end" fontSize="11" fill="var(--muted)" className="tabular-nums">{compact.format(v)}</text>
            </g>
          ))}
          {xt.map((k) => (
            <text key={k} x={x(k)} y={H - 6} fontSize="11" fill="var(--muted)" textAnchor={n === 1 ? "middle" : k === 0 ? "start" : k === n - 1 ? "end" : "middle"}>{label(data[k].date)}</text>
          ))}
          <g clipPath={`url(#${uid}-reveal)`}>
            <path d={area} fill={`url(#${uid}-fill)`} />
            <path d={line} fill="none" stroke="var(--accent)" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={x(n - 1)} cy={y(end.value)} r="4" fill={end.value < 0 ? "var(--neg)" : "var(--accent)"} stroke="var(--surface)" strokeWidth="2" />
          </g>
          {p && i !== null && (
            <g className="pointer-events-none">
              <motion.line initial={false} animate={{ x1: x(i), x2: x(i) }} transition={glide} y1={PAD.top} y2={PAD.top + plotH} stroke="var(--muted)" strokeDasharray="3 4" />
              <motion.circle initial={false} animate={{ cx: x(i), cy: y(p.value) }} transition={glide} r="11" fill={p.value < 0 ? "var(--neg)" : "var(--accent)"} opacity="0.22" />
              <motion.circle initial={false} animate={{ cx: x(i), cy: y(p.value) }} transition={glide} r="5" fill={p.value < 0 ? "var(--neg)" : "var(--accent)"} stroke="var(--surface)" strokeWidth="2.5" />
            </g>
          )}
        </svg>
      )}
      {p && i !== null && (
        <FloatingTip x={x(i)} y={y(p.value)} width={width} height={H}>
          <p className="text-[11px] text-[var(--muted)]">{full(p.date)}</p>
          <p className={`text-sm font-semibold tabular-nums ${p.value < 0 ? "text-[var(--neg)]" : ""}`}>{brl(p.value)}</p>
          {dayDelta !== 0 && <p className={`text-[11px] tabular-nums ${dayDelta > 0 ? "text-[var(--pos)]" : "text-[var(--neg)]"}`}>{signed(dayDelta)} no dia</p>}
        </FloatingTip>
      )}
      <p className="sr-only" aria-live="polite">{p ? `${full(p.date)}: saldo ${brl(p.value)}` : ""}</p>
    </div>
  );
}
