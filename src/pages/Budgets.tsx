import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { CATS, EASE } from "../lib/constants";
import { brl } from "../lib/format";
import { useFinance } from "../lib/finance-context";
import { FIELD } from "../components/ui/styles";
import { empty } from "../components/ui/Empty";

export default function Budgets() {
  const { byCat, budgets, setBudget, addBudget, delBudget } = useFinance();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", limit: "" });
  const [err, setErr] = useState("");
  const [confirm, setConfirm] = useState<string | null>(null);
  const names = Object.keys(budgets);

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const limit = parseFloat(f.limit.replace(",", "."));
    if (!f.name.trim() || !(limit > 0)) return setErr("Informe o nome e um limite maior que zero.");
    if (!addBudget(f.name.trim(), limit)) return setErr("Já existe um orçamento com esse nome.");
    setF({ name: "", limit: "" }); setErr(""); setOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end"><button onClick={() => { setOpen(!open); setErr(""); }} className="rounded-full bg-white/10 px-5 py-2 text-sm font-medium transition hover:bg-white/15 active:scale-95">{open ? "Cancelar" : "Novo orçamento"}</button></div>
      <AnimatePresence>
        {open && (
          <motion.form onSubmit={create} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease: EASE }} className="card max-w-3xl overflow-hidden">
            <div className="grid gap-3 p-5 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto] md:items-center">
              <input className={FIELD} placeholder="Categoria (ex.: Saúde, Assinaturas)" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
              <input className={FIELD} placeholder="Limite mensal" inputMode="decimal" value={f.limit} onChange={(e) => setF({ ...f, limit: e.target.value })} />
              <button className="btn-glow px-6 py-2.5 text-sm">Criar orçamento</button>
              {err && <p className="text-sm text-[var(--neg)] md:col-span-3">{err}</p>}
              <p className="text-xs text-[var(--muted)] md:col-span-3">A categoria ganha uma cor própria e passa a aparecer nas transações, nos gráficos e nos relatórios.</p>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <AnimatePresence initial={false}>
          {names.map((c) => {
            const spent = byCat[c] || 0, lim = budgets[c], over = spent > lim;
            const step = (d: number) => setBudget(c, Math.max(50, lim + d * 50));
            return (
              <motion.div key={c} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3, ease: EASE }} className="card p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2 font-medium"><i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: CATS[c] }} /><span className="truncate">{c}</span></span>
                  <div className="flex items-center gap-1.5 text-sm">
                    <button onClick={() => step(-1)} aria-label={`Diminuir limite de ${c}`} className="h-7 w-7 rounded-lg bg-white/10 transition hover:bg-white/20 active:scale-90">−</button>
                    <span className="w-24 text-center text-[var(--muted)]">{brl(lim)}</span>
                    <button onClick={() => step(1)} aria-label={`Aumentar limite de ${c}`} className="h-7 w-7 rounded-lg bg-white/10 transition hover:bg-white/20 active:scale-90">+</button>
                    {confirm === c ? (
                      <><button onClick={() => { delBudget(c); setConfirm(null); }} className="ml-1 rounded-lg bg-[var(--neg)]/20 px-2 py-1.5 text-xs text-[var(--neg)]">Excluir</button><button onClick={() => setConfirm(null)} className="rounded-lg px-2 py-1.5 text-xs text-[var(--muted)]">Não</button></>
                    ) : <button onClick={() => setConfirm(c)} aria-label={`Excluir orçamento ${c}`} className="ml-1 rounded-lg p-1.5 text-[var(--muted)] hover:bg-white/10 hover:text-white"><Trash2 size={15} /></button>}
                  </div>
                </div>
                <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full" initial={false} animate={{ width: `${Math.min(spent / lim, 1) * 100}%`, backgroundColor: over ? "#ff8a8a" : CATS[c] }} transition={{ duration: 0.7, ease: EASE }} /></div>
                <p className="mt-2 text-xs text-[var(--muted)]">{brl(spent)} gastos · {over ? `passou ${brl(spent - lim)}` : `restam ${brl(lim - spent)}`}</p>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      {names.length === 0 && empty("Nenhum orçamento. Crie o primeiro em “Novo orçamento”.")}
    </div>
  );
}
