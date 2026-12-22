import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { EASE } from "../lib/constants";
import { brl } from "../lib/format";
import { useFinance } from "../lib/finance-context";
import { FIELD } from "../components/ui/styles";
import { DateField } from "../components/ui/DateField";
import { empty } from "../components/ui/Empty";

const daysLeft = (d: string | null) => {
  if (!d) return "Sem prazo";
  const n = Math.ceil((new Date(`${d}T00:00:00`).getTime() - Date.now()) / 864e5);
  return n < 0 ? `Venceu há ${-n} dias` : n === 0 ? "Vence hoje" : `Faltam ${n} dias`;
};
const num = (s: string) => parseFloat(s.replace(",", "."));

export default function Goals() {
  const { goals, addGoal, delGoal, contribute } = useFinance();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", target: "", deadline: "" });
  const [amount, setAmount] = useState<Record<string, string>>({});
  const [confirm, setConfirm] = useState<string | null>(null);

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const target = num(form.target);
    if (!form.name.trim() || !(target > 0)) return;
    addGoal(form.name.trim(), target, form.deadline || null);
    setForm({ name: "", target: "", deadline: "" }); setOpen(false);
  };
  const add = (id: string) => {
    const v = num(amount[id] ?? "");
    if (!(v > 0)) return;
    contribute(id, v); setAmount((a) => ({ ...a, [id]: "" }));
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setOpen(!open)} className="rounded-full bg-white/10 px-5 py-2 text-sm font-medium transition hover:bg-white/15 active:scale-95">{open ? "Cancelar" : "Nova meta"}</button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.form onSubmit={create} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease: EASE }} className="card max-w-3xl overflow-hidden">
            <div className="grid gap-3 p-5 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
              <input className={`${FIELD}`} placeholder="Nome (ex.: Viagem, Notebook)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className={FIELD} placeholder="Valor desejado" inputMode="decimal" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} />
              <DateField label="Prazo (opcional)" value={form.deadline} onChange={(v) => setForm({ ...form, deadline: v })} />
              <button className="rounded-xl bg-[var(--accent)] py-2.5 text-sm font-semibold text-[#0b1020] transition active:scale-95 md:col-span-3">Criar meta</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <AnimatePresence initial={false}>
          {goals.map((g) => {
            const saved = g.contributions.reduce((s, c) => s + c.amount, 0);
            const pct = Math.min(saved / g.target, 1);
            const done = saved >= g.target;
            return (
              <motion.div key={g.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3, ease: EASE }} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div><p className="font-medium">{g.name}</p><p className="text-xs text-[var(--muted)]">{daysLeft(g.deadline)}</p></div>
                  {confirm === g.id ? (
                    <div className="flex gap-2 text-xs">
                      <button onClick={() => { delGoal(g); setConfirm(null); }} className="rounded-lg bg-[var(--neg)]/20 px-2.5 py-1.5 text-[var(--neg)]">Confirmar exclusão</button>
                      <button onClick={() => setConfirm(null)} className="rounded-lg px-2.5 py-1.5 text-[var(--muted)] hover:bg-white/10">Cancelar</button>
                    </div>
                  ) : (
                    <button onClick={() => setConfirm(g.id)} aria-label={`Excluir meta ${g.name}`} className="rounded-lg p-2 text-[var(--muted)] hover:bg-white/10 hover:text-white"><Trash2 size={16} /></button>
                  )}
                </div>
                <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/10">
                  <motion.div className="h-full rounded-full" initial={{ width: 0 }} animate={{ width: `${pct * 100}%`, backgroundColor: done ? "#6fd6a5" : "#7aa7ff" }} transition={{ duration: 0.8, ease: EASE }} />
                </div>
                <p className="mt-2 text-sm">{brl(saved)} <span className="text-[var(--muted)]">de {brl(g.target)} · {Math.round(pct * 100)}%</span></p>
                {done && <p className="mt-1 text-xs text-[var(--pos)]">Meta concluída!</p>}
                <div className="mt-4 flex gap-2">
                  <input className={FIELD} placeholder="Valor do aporte" inputMode="decimal" value={amount[g.id] ?? ""} onChange={(e) => setAmount((a) => ({ ...a, [g.id]: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && add(g.id)} />
                  <button onClick={() => add(g.id)} className="shrink-0 rounded-xl bg-white/10 px-4 text-sm font-medium transition hover:bg-white/15 active:scale-95">Adicionar</button>
                </div>
                {g.contributions.length > 0 && (
                  <ul className="mt-3 space-y-1 text-xs text-[var(--muted)]">
                    {g.contributions.slice(0, 3).map((c) => <li key={c.id} className="flex justify-between"><span>{new Date(c.date).toLocaleDateString("pt-BR")}</span><span>+ {brl(c.amount)}</span></li>)}
                  </ul>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      {goals.length === 0 && !open && empty("Nenhuma meta ainda. Crie a primeira em “Nova meta”.")}
    </div>
  );
}
