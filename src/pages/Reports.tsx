import { motion } from "framer-motion";
import { CATS, EASE, MONTH_NAMES } from "../lib/constants";
import { brl } from "../lib/format";
import { useFinance } from "../lib/finance-context";
import type { Kind, Tx } from "../lib/types";

const prevKey = (m: string) => { const [y, n] = m.split("-").map(Number); return n === 1 ? `${y - 1}-12` : `${y}-${String(n - 1).padStart(2, "0")}`; };
const sum = (all: Tx[], m: string, k: Kind) => all.filter((t) => t.date.startsWith(m) && t.type === k).reduce((s, t) => s + t.value, 0);
const cats = (all: Tx[], m: string) => all.filter((t) => t.date.startsWith(m) && t.type === "out").reduce<Record<string, number>>((o, t) => ({ ...o, [t.cat]: (o[t.cat] || 0) + t.value }), {});

export default function Reports() {
  const { all, month } = useFinance();
  const [yy, mm] = month.split("-").map(Number);
  const base = mm <= 6 ? 1 : 7;
  const series = Array.from({ length: 6 }, (_, i) => { const n = base + i, k = `${yy}-${String(n).padStart(2, "0")}`; return { k, l: MONTH_NAMES[n - 1], inc: sum(all, k, "in"), exp: sum(all, k, "out") }; });
  const max = Math.max(1, ...series.flatMap((s) => [s.inc, s.exp]));
  const cur = cats(all, month), old = cats(all, prevKey(month));
  const rows = Object.keys({ ...cur, ...old }).map((c) => ({ c, now: cur[c] || 0, was: old[c] || 0 })).sort((a, b) => b.now - a.now);
  const top = Math.max(1, ...rows.map((r) => r.now));

  const exportAll = () => {
    const data = [["Data", "Descrição", "Categoria", "Tipo", "Valor"], ...[...all].sort((a, b) => a.date.localeCompare(b.date)).map((t) => [t.date.split("-").reverse().join("/"), t.desc, t.cat, t.type === "in" ? "Receita" : "Despesa", t.value.toFixed(2).replace(".", ",")])];
    const csv = "\uFEFF" + data.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "myfinance-historico.csv"; a.click(); URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-[var(--muted)]">Receitas e despesas por mês</p>
          <div className="flex gap-4 text-xs text-[var(--muted)]"><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-[var(--pos)]" />Receitas</span><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-[var(--neg)]" />Despesas</span></div>
        </div>
        <div className="flex h-48 items-end gap-3 sm:gap-6">
          {series.map((s) => (
            <div key={s.k} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-40 w-full items-end justify-center gap-1.5">
                <motion.div className="w-1/3 max-w-8 rounded-t-lg bg-[var(--pos)]" initial={{ height: 0 }} animate={{ height: `${(s.inc / max) * 100}%` }} transition={{ duration: 0.8, ease: EASE }} />
                <motion.div className="w-1/3 max-w-8 rounded-t-lg bg-[var(--neg)]" initial={{ height: 0 }} animate={{ height: `${(s.exp / max) * 100}%` }} transition={{ duration: 0.8, ease: EASE }} />
              </div>
              <p className={`text-xs ${s.k === month ? "font-semibold" : "text-[var(--muted)]"}`}>{s.l}</p>
              <p className={`text-[11px] ${s.inc - s.exp < 0 ? "text-[var(--neg)]" : "text-[var(--muted)]"}`}>{brl(s.inc - s.exp)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-5">
        <p className="mb-4 text-sm text-[var(--muted)]">Despesas por categoria, comparado ao mês anterior</p>
        <ul className="space-y-3">
          {rows.map((r) => {
            const d = r.was ? Math.round(((r.now - r.was) / r.was) * 100) : null;
            return (
              <li key={r.c}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: CATS[r.c] }} />{r.c}</span>
                  <span>{brl(r.now)} <span className={`ml-2 text-xs ${d === null ? "text-[var(--muted)]" : d > 0 ? "text-[var(--neg)]" : "text-[var(--pos)]"}`}>{d === null ? (r.now ? "novo" : "") : `${d > 0 ? "+" : d < 0 ? "−" : ""}${Math.abs(d)}%`}</span></span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full" style={{ background: CATS[r.c] }} initial={{ width: 0 }} animate={{ width: `${(r.now / top) * 100}%` }} transition={{ duration: 0.8, ease: EASE }} /></div>
              </li>
            );
          })}
        </ul>
        {rows.length === 0 && <p className="py-6 text-center text-sm text-[var(--muted)]">Sem despesas neste mês nem no anterior.</p>}
      </div>

      <div className="flex justify-end"><button onClick={exportAll} className="rounded-full bg-white/10 px-5 py-2 text-sm font-medium transition hover:bg-white/15 active:scale-95">Exportar histórico completo (CSV)</button></div>
    </div>
  );
}
