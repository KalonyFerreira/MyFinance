import { useState } from "react";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Download } from "lucide-react";
import type { Filter } from "../lib/types";
import { EASE, FILTERS, catColor } from "../lib/constants";
import { addDays, balanceSeries, buckets, byCategory, inRange, prevRange, rangeFor, sumIn } from "../lib/analytics";
import type { Preset, Range } from "../lib/analytics";
import { brl } from "../lib/format";
import { useFinance } from "../lib/finance-context";
import { Pills } from "../components/ui/Pills";
import { ScrollRow } from "../components/ui/ScrollRow";
import { Select } from "../components/ui/Select";
import { DateField } from "../components/ui/DateField";
import { Stat } from "../components/ui/Stat";
import { Pie } from "../components/ui/PieChart";
import { empty } from "../components/ui/Empty";
import { BalanceChart } from "../components/charts/BalanceChart";
import { BarChart } from "../components/charts/BarChart";
import { Comparison } from "../components/charts/Comparison";

const PRESETS: [Preset, string][] = [["1", "Mês"], ["3", "3 meses"], ["6", "6 meses"], ["12", "12 meses"], ["custom", "Período"]];
const DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const FULL_DAYS = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];
const br = (d: string) => d.split("-").reverse().join("/");
const pct = (a: number, b: number) => (b ? Math.round(((a - b) / b) * 100) : null);

const Panel = ({ title, hint, right, children }: { title: string; hint?: string; right?: ReactNode; children: ReactNode }) => (
  <section className="card min-w-0 p-5">
    <div className="mb-4 flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-sm font-medium">{title}</p>{hint && <p className="mt-0.5 text-xs text-[var(--muted)]">{hint}</p>}</div>{right}</div>
    {children}
  </section>
);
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
  const barData = valid ? buckets(range).map((b) => { const r = rows.filter((t) => t.date >= b.start && t.date <= b.end); return { label: b.label, title: `${br(b.start)} a ${br(b.end)}`, inc: sumIn(r, "in"), exp: sumIn(r, "out") }; }) : [];
  const cur = byCategory(rows, kind), old = byCategory(valid ? pick(prev) : [], kind);
  const pie = Object.entries(cur).sort((a, b) => b[1] - a[1]);
  const total = pie.reduce((s, [, v]) => s + v, 0);
  const names = Array.from(new Set([...Object.keys(cur), ...Object.keys(old)])).sort((a, b) => (cur[b] || 0) - (cur[a] || 0));
  const week = DAYS.map((label, d) => { const v = rows.filter((t) => t.type === kind && new Date(`${t.date}T00:00:00`).getDay() === d).reduce((s, t) => s + t.value, 0); return { label, title: FULL_DAYS[d], inc: kind === "in" ? v : 0, exp: kind === "out" ? v : 0 }; });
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
              {rows.length ? <BarChart data={barData} showIn={showIn} showOut={showOut} ariaLabel="Receitas e despesas por período" /> : empty("Sem lançamentos neste período.")}
            </Panel>
            <Panel title="Evolução do saldo" hint="Dinheiro em conta: compras no cartão só entram quando a fatura é paga">
              {bal.length ? <BalanceChart data={bal} /> : empty("Sem movimentações até hoje neste período.")}
            </Panel>
            <Panel title={kind === "in" ? "Receitas por categoria" : "Despesas por categoria"} hint={dPrev === null ? undefined : `${dPrev > 0 ? "+" : dPrev < 0 ? "−" : ""}${Math.abs(dPrev)}% em relação ao período anterior`}>
              {pie.length ? <Pie data={pie} total={total} label="Total" /> : empty("Nada por categoria neste período.")}
            </Panel>
            <Panel title="Comparação entre períodos" hint="A barra é o período atual; o traço, o anterior">
              {names.length ? <Comparison names={names} current={cur} previous={old} kind={kind} /> : empty("Sem dados para comparar.")}
            </Panel>
            <Panel title="Distribuição por dia da semana" hint={kind === "in" ? "Quando as receitas entram" : "Em que dias você mais gasta"}>
              {rows.length ? <BarChart share data={week} showIn={kind === "in"} showOut={kind === "out"} ariaLabel="Distribuição por dia da semana" /> : empty("Sem lançamentos neste período.")}
            </Panel>
            <Panel title="Acompanhamento de orçamentos" hint="Mês selecionado no topo da página">
              {Object.keys(budgets).length ? (
                <ul className="space-y-3.5">
                  {Object.entries(budgets).map(([c, lim]) => { const s = byCat[c] || 0, over = s > lim, used = Math.round((s / lim) * 100); return (
                    <li key={c}>
                      <div className="mb-1.5 flex items-center justify-between gap-3 text-sm"><span className="flex min-w-0 items-center gap-2"><i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: catColor(c) }} /><span className="truncate">{c}</span></span><span className="shrink-0 tabular-nums">{brl(s)} <span className="text-[var(--muted)]">/ {brl(lim)}</span></span></div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full" style={{ backgroundColor: over ? "var(--neg)" : catColor(c) }} initial={{ width: 0 }} animate={{ width: `${Math.min(s / lim, 1) * 100}%` }} transition={{ duration: 0.7, ease: EASE }} /></div>
                      <p className={`mt-1.5 flex justify-between gap-3 text-xs ${over ? "text-[var(--neg)]" : used >= 80 ? "text-[var(--warn)]" : "text-[var(--muted)]"}`}><span>{used}% usado</span><span className="tabular-nums">{over ? `passou ${brl(s - lim)}` : `restam ${brl(lim - s)}`}</span></p>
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
