import { useState } from "react";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Download } from "lucide-react";
import type { Filter } from "../lib/types";
import { CATS, EASE, FILTERS } from "../lib/constants";
import { addDays, balanceSeries, buckets, byCategory, inRange, prevRange, rangeFor, sumIn } from "../lib/analytics";
import type { Preset, Range } from "../lib/analytics";
import { brl } from "../lib/format";
import { useFinance } from "../lib/finance-context";
import { Pills } from "../components/ui/Pills";
import { ScrollRow } from "../components/ui/ScrollRow";
import { Select } from "../components/ui/Select";
import { DateField } from "../components/ui/DateField";
import { Stat } from "../components/ui/Stat";
import { empty } from "../components/ui/Empty";

const PRESETS: [Preset, string][] = [["1", "Mês"], ["3", "3 meses"], ["6", "6 meses"], ["12", "12 meses"], ["custom", "Período"]];
const DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const col = (c: string) => CATS[c] ?? "#a3a9c2";
const br = (d: string) => d.split("-").reverse().join("/");
const pct = (a: number, b: number) => (b ? Math.round(((a - b) / b) * 100) : null);

const Panel = ({ title, hint, right, children }: { title: string; hint?: string; right?: ReactNode; children: ReactNode }) => (
  <section className="card min-w-0 p-5">
    <div className="mb-4 flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-sm font-medium">{title}</p>{hint && <p className="mt-0.5 text-xs text-[var(--muted)]">{hint}</p>}</div>{right}</div>
    {children}
  </section>
);
const Tip = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`sheet pointer-events-none absolute z-10 whitespace-nowrap rounded-lg px-3 py-2 text-xs ${className}`}>{children}</div>
);

/** Barras agrupadas (receitas x despesas) com destaque e tooltip ao passar o mouse ou tocar */
function Bars({ data, showIn, showOut }: { data: { label: string; inc: number; exp: number }[]; showIn: boolean; showOut: boolean }) {
  const [hot, setHot] = useState<number | null>(null);
  const max = Math.max(1, ...data.flatMap((d) => [showIn ? d.inc : 0, showOut ? d.exp : 0]));
  return (
    <div>
      <div className="relative flex h-48 items-end gap-1.5 border-b border-[var(--line)] sm:gap-3" onMouseLeave={() => setHot(null)}>
        {[0.33, 0.66].map((g) => <div key={g} className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[var(--line)]" style={{ bottom: `${g * 100}%` }} />)}
        {data.map((d, i) => (
          <button key={i} type="button" onMouseEnter={() => setHot(i)} onFocus={() => setHot(i)} onClick={() => setHot(hot === i ? null : i)} aria-label={`${d.label}: receitas ${brl(d.inc)}, despesas ${brl(d.exp)}`} className="relative flex h-full min-w-0 flex-1 items-end justify-center gap-1 rounded-md outline-none">
            {hot === i && <span className="absolute inset-0 rounded-md bg-white/5" />}
            {showIn && <motion.i className="relative w-2/5 max-w-7 rounded-t-md bg-[var(--pos)]" initial={{ height: 0 }} animate={{ height: `${(d.inc / max) * 100}%` }} transition={{ duration: 0.7, ease: EASE }} />}
            {showOut && <motion.i className="relative w-2/5 max-w-7 rounded-t-md bg-[var(--neg)]" initial={{ height: 0 }} animate={{ height: `${(d.exp / max) * 100}%` }} transition={{ duration: 0.7, ease: EASE }} />}
            {hot === i && <Tip className={`top-0 ${i === 0 ? "left-0" : i === data.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2"}`}><p className="mb-1 font-medium">{d.label}</p>{showIn && <p className="text-[var(--pos)]">Receitas {brl(d.inc)}</p>}{showOut && <p className="text-[var(--neg)]">Despesas {brl(d.exp)}</p>}</Tip>}
          </button>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5 sm:gap-3">{data.map((d, i) => <span key={i} className="min-w-0 flex-1 truncate text-center text-xs text-[var(--muted)]">{d.label}</span>)}</div>
    </div>
  );
}

/** Linha do saldo com área, ponto e tooltip que acompanham o ponteiro */
function Line({ pts }: { pts: { date: string; value: number }[] }) {
  const [hot, setHot] = useState<number | null>(null);
  const W = 600, H = 190, P = 10, n = pts.length;
  const vals = pts.map((p) => p.value), lo = Math.min(0, ...vals), span = (Math.max(0, ...vals) - lo) || 1;
  const x = (i: number) => (n === 1 ? W / 2 : P + (i / (n - 1)) * (W - 2 * P));
  const y = (v: number) => H - P - ((v - lo) / span) * (H - 2 * P);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join(" ");
  const move = (e: React.PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); setHot(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1))))); };
  const p = hot === null ? null : pts[hot];
  const left = hot === null ? 0 : Math.min(86, Math.max(14, (x(hot) / W) * 100));
  return (
    <div className="relative" onPointerMove={move} onPointerLeave={() => setHot(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-48 w-full touch-pan-y overflow-visible">
        <defs><linearGradient id="bal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--accent)" stopOpacity="0.32" /><stop offset="1" stopColor="var(--accent)" stopOpacity="0" /></linearGradient></defs>
        {lo < 0 && <line x1={P} x2={W - P} y1={y(0)} y2={y(0)} stroke="var(--line)" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />}
        <motion.path key={`a${d}`} d={`${d} L${x(n - 1)} ${H - P} L${x(0)} ${H - P} Z`} fill="url(#bal)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9 }} />
        <motion.path key={`l${d}`} d={d} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: EASE }} />
      </svg>
      {p && hot !== null && (
        <>
          <span className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--bg)] bg-[var(--accent)]" style={{ left: `${(x(hot) / W) * 100}%`, top: `${(y(p.value) / H) * 100}%` }} />
          <Tip className="-top-2 -translate-x-1/2 -translate-y-full" ><span style={{ position: "relative", left: `${left - (x(hot) / W) * 100}%` }}>{br(p.date)} · <b className="tabular-nums">{brl(p.value)}</b></span></Tip>
        </>
      )}
      <div className="mt-2 flex justify-between text-xs text-[var(--muted)]"><span>{br(pts[0].date)}</span><span>{br(pts[n - 1].date)}</span></div>
    </div>
  );
}

/** Rosca interativa: passar o mouse (ou tocar) destaca a fatia e mostra valor e participação */
function Pie({ data, total, label }: { data: [string, number][]; total: number; label: string }) {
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

export default function Charts() {
  const { all, payments, month, budgets, byCat } = useFinance();
  const today = new Date().toLocaleDateString("sv-SE");
  const [preset, setPreset] = useState<Preset>("3");
  const [custom, setCustom] = useState<Range>({ start: addDays(today, -29), end: today });
  const [cat, setCat] = useState("Todas");
  const [type, setType] = useState<Filter>("all");
  const [hide, setHide] = useState({ in: false, out: false });
  const range = rangeFor(preset, month, custom);
  const valid = Boolean(range.start && range.end && range.start <= range.end);
  const prev = prevRange(valid ? range : { start: today, end: today });
  const pick = (r: Range) => all.filter((t) => inRange(t.date, r) && (cat === "Todas" || t.cat === cat));
  const rows = valid ? pick(range) : [];
  const kind = type === "in" ? "in" : "out";
  const showIn = type !== "out" && !hide.in, showOut = type !== "in" && !hide.out;
  const inc = sumIn(rows, "in"), exp = sumIn(rows, "out");
  const barData = valid ? buckets(range).map((b) => { const r = rows.filter((t) => t.date >= b.start && t.date <= b.end); return { label: b.label, inc: sumIn(r, "in"), exp: sumIn(r, "out") }; }) : [];
  const cur = byCategory(rows, kind), old = byCategory(valid ? pick(prev) : [], kind);
  const pie = Object.entries(cur).sort((a, b) => b[1] - a[1]);
  const total = pie.reduce((s, [, v]) => s + v, 0);
  const names = Array.from(new Set([...Object.keys(cur), ...Object.keys(old)])).sort((a, b) => (cur[b] || 0) - (cur[a] || 0));
  const cmpMax = Math.max(1, ...names.flatMap((c) => [cur[c] || 0, old[c] || 0]));
  const week = DAYS.map((label, d) => { const v = rows.filter((t) => t.type === kind && new Date(`${t.date}T00:00:00`).getDay() === d).reduce((s, t) => s + t.value, 0); return { label, inc: kind === "in" ? v : 0, exp: kind === "out" ? v : 0 }; });
  const bal = valid ? balanceSeries(all, payments, range, today) : [];
  const cats = ["Todas", ...Array.from(new Set(all.map((t) => t.cat))).sort()];
  const dPrev = pct(kind === "in" ? inc : exp, kind === "in" ? sumIn(valid ? pick(prev) : [], "in") : sumIn(valid ? pick(prev) : [], "out"));

  const exportCsv = () => {
    const data = [["Data", "Descrição", "Categoria", "Tipo", "Origem", "Valor"], ...[...rows].sort((a, b) => a.date.localeCompare(b.date)).map((t) => [br(t.date), t.desc, t.cat, t.type === "in" ? "Receita" : "Despesa", t.src === "card" ? "Cartão" : "Lançamento", t.value.toFixed(2).replace(".", ",")])];
    const csv = "\uFEFF" + data.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `myfinance-${range.start}_${range.end}.csv`; a.click(); URL.revokeObjectURL(a.href);
  };
  const legend = (k: "in" | "out", label: string, color: string, on: boolean) => (
    <button key={k} onClick={() => setHide({ ...hide, [k]: !hide[k] })} aria-pressed={on} className={`flex items-center gap-1.5 whitespace-nowrap text-xs transition ${on ? "" : "opacity-40"}`}><i className="h-2 w-2 rounded-full" style={{ background: color }} />{label}</button>
  );

  return (
    <div className="space-y-4">
      <div className="card space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <ScrollRow><Pills items={PRESETS} value={preset} onChange={setPreset} id="an-p" /></ScrollRow>
          <div className="w-40 shrink-0"><Select value={cat} options={cats} onChange={setCat} /></div>
          <ScrollRow><Pills items={FILTERS} value={type} onChange={setType} id="an-t" /></ScrollRow>
          <button onClick={exportCsv} disabled={!rows.length} aria-label="Exportar período em CSV" title="Exportar período em CSV" className="ml-auto grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--line)] bg-white/5 text-[var(--muted)] transition hover:bg-white/10 hover:text-[var(--text)] disabled:opacity-40"><Download size={18} /></button>
        </div>
        {preset === "custom" && <div className="grid max-w-md grid-cols-2 gap-3"><DateField label="De" value={custom.start} onChange={(v) => setCustom({ ...custom, start: v })} /><DateField label="Até" value={custom.end} onChange={(v) => setCustom({ ...custom, end: v })} /></div>}
        <p className="text-xs text-[var(--muted)]">{valid ? <>{br(range.start)} a {br(range.end)} · comparado a {br(prev.start)} a {br(prev.end)}</> : "Informe uma data inicial e final válidas (a inicial não pode ser depois da final)."}</p>
      </div>

      {valid && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Receitas" amount={inc} tone="text-[var(--pos)]" /><Stat label="Despesas" amount={exp} tone="text-[var(--neg)]" />
            <Stat label="Resultado" amount={inc - exp} tone={inc - exp < 0 ? "text-[var(--neg)]" : ""} /><Stat label="Economia" value={inc ? `${Math.round(((inc - exp) / inc) * 100)}%` : "—"} />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Receitas versus despesas" hint="Toque ou passe o mouse nas barras" right={<div className="flex gap-3">{legend("in", "Receitas", "var(--pos)", showIn)}{legend("out", "Despesas", "var(--neg)", showOut)}</div>}>
              {rows.length ? <Bars data={barData} showIn={showIn} showOut={showOut} /> : empty("Sem lançamentos neste período.")}
            </Panel>
            <Panel title="Evolução do saldo" hint="Dinheiro em conta: compras no cartão só entram quando a fatura é paga">
              {bal.length ? <Line pts={bal} /> : empty("Sem movimentações até hoje neste período.")}
            </Panel>
            <Panel title={kind === "in" ? "Receitas por categoria" : "Despesas por categoria"} hint={dPrev === null ? undefined : `${dPrev > 0 ? "+" : dPrev < 0 ? "−" : ""}${Math.abs(dPrev)}% em relação ao período anterior`}>
              {pie.length ? <Pie data={pie} total={total} label="Total" /> : empty("Nada por categoria neste período.")}
            </Panel>
            <Panel title="Comparação entre períodos" hint="Período atual (cor) e anterior (cinza)">
              {names.length ? (
                <ul className="space-y-3">
                  {names.map((c) => { const a = cur[c] || 0, b = old[c] || 0, d = pct(a, b); return (
                    <li key={c}>
                      <div className="mb-1 flex items-center justify-between gap-3 text-sm"><span className="flex min-w-0 items-center gap-2"><i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: col(c) }} /><span className="truncate">{c}</span></span><span className="shrink-0 tabular-nums">{brl(a)} <span className={`ml-1 text-xs ${d === null ? "text-[var(--muted)]" : (d > 0) === (kind === "out") ? "text-[var(--neg)]" : "text-[var(--pos)]"}`}>{d === null ? (a ? "novo" : "") : `${d > 0 ? "+" : d < 0 ? "−" : ""}${Math.abs(d)}%`}</span></span></div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full" style={{ background: col(c) }} initial={false} animate={{ width: `${(a / cmpMax) * 100}%` }} transition={{ duration: 0.7, ease: EASE }} /></div>
                      <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/5"><motion.div className="h-full rounded-full bg-white/30" initial={false} animate={{ width: `${(b / cmpMax) * 100}%` }} transition={{ duration: 0.7, ease: EASE }} /></div>
                    </li>); })}
                </ul>
              ) : empty("Sem dados para comparar.")}
            </Panel>
            <Panel title="Distribuição por dia da semana" hint={kind === "in" ? "Quando as receitas entram" : "Em que dias você mais gasta"}>
              {rows.length ? <Bars data={week} showIn={kind === "in"} showOut={kind === "out"} /> : empty("Sem lançamentos neste período.")}
            </Panel>
            <Panel title="Acompanhamento de orçamentos" hint="Mês selecionado no topo da página">
              {Object.keys(budgets).length ? (
                <ul className="space-y-3.5">
                  {Object.entries(budgets).map(([c, lim]) => { const s = byCat[c] || 0, over = s > lim; return (
                    <li key={c}>
                      <div className="mb-1 flex items-center justify-between gap-3 text-sm"><span className="flex min-w-0 items-center gap-2"><i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: col(c) }} /><span className="truncate">{c}</span></span><span className={`shrink-0 tabular-nums ${over ? "text-[var(--neg)]" : "text-[var(--muted)]"}`}>{brl(s)} / {brl(lim)}</span></div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full" initial={false} animate={{ width: `${Math.min(s / lim, 1) * 100}%`, backgroundColor: over ? "#ff8a8a" : col(c) }} transition={{ duration: 0.7, ease: EASE }} /></div>
                    </li>); })}
                </ul>
              ) : empty("Crie orçamentos em Planejamento para acompanhá-los aqui.")}
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}
