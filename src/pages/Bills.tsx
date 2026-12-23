import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Kind } from "../lib/types";
import { EASE, INC } from "../lib/constants";
import { brl } from "../lib/format";
import { useFinance } from "../lib/finance-context";
import { FIELD } from "../components/ui/styles";
import { DateField } from "../components/ui/DateField";
import { Plus } from "lucide-react";
import { Pills } from "../components/ui/Pills";
import { Stat } from "../components/ui/Stat";
import { Select } from "../components/ui/Select";
import { ScheduledRow } from "../components/ScheduledRow";
import { empty } from "../components/ui/Empty";

export default function Bills() {
  const { scheduled, all, addScheduled, outCats } = useFinance();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ type: "out" as Kind, desc: "", value: "", cat: "Moradia", due: new Date().toLocaleDateString("sv-SE") });
  const [err, setErr] = useState("");
  const done = all.filter((t) => t.due).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const income = scheduled.filter((t) => t.type === "in").reduce((s, t) => s + t.value, 0);
  const outgo = scheduled.filter((t) => t.type === "out").reduce((s, t) => s + t.value, 0);

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const value = parseFloat(f.value.replace(",", "."));
    if (!f.desc.trim() || !(value > 0) || !f.due) { setErr("Informe descrição, valor e data."); return; }
    addScheduled({ desc: f.desc.trim(), value, type: f.type, cat: f.cat, due: f.due });
    setF({ ...f, desc: "", value: "" }); setErr(""); setOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3"><Stat label="A receber" value={brl(income)} tone="text-[var(--pos)]" /><Stat label="A pagar" value={brl(outgo)} tone="text-[var(--neg)]" /></div>
      <button onClick={() => { setOpen(!open); setErr(""); }} className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white/5 px-5 py-2.5 text-sm font-medium transition hover:bg-white/10 active:scale-95"><Plus size={16} />{open ? "Cancelar" : "Novo lançamento futuro"}</button>
      <AnimatePresence>
        {open && (
          <motion.form onSubmit={create} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: EASE }} className="card max-w-3xl">
            <div className="grid gap-3 p-5 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              <div className="md:col-span-2"><Pills<Kind> items={[["out", "A pagar"], ["in", "A receber"]]} value={f.type} onChange={(t) => setF({ ...f, type: t, cat: t === "out" ? "Moradia" : INC[0] })} id="billtype" /></div>
              <input className={FIELD} placeholder="Descrição (ex.: Academia, Salário)" value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} />
              <input className={FIELD} placeholder="Valor" inputMode="decimal" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} />
              <Select value={f.cat} options={f.type === "out" ? outCats : INC} onChange={(c) => setF({ ...f, cat: c })} />
              <DateField label="Data" value={f.due} onChange={(v) => setF({ ...f, due: v })} />
              {err && <p className="text-sm text-[var(--neg)] md:col-span-2">{err}</p>}
              <button className="btn-glow py-2.5 text-sm md:col-span-2">Agendar</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
      <div className="card px-4 py-2 sm:px-5">
        <ul><AnimatePresence initial={false}>{scheduled.map((t) => <ScheduledRow key={t.id} t={t} />)}</AnimatePresence></ul>
        {scheduled.length === 0 && empty("Nada agendado. Cadastre contas a pagar, recebimentos ou crie uma recorrência.")}
      </div>
      {done.length > 0 && (
        <div className="card p-5">
          <p className="mb-2 text-sm text-[var(--muted)]">Concluídos recentemente</p>
          <ul className="space-y-1 text-sm text-[var(--muted)]">{done.map((t) => <li key={t.id} className="flex justify-between gap-3"><span className="truncate">{t.desc}</span><span className="shrink-0">{t.type === "out" ? "Pago" : "Recebido"} · {brl(t.value)}</span></li>)}</ul>
        </div>
      )}
    </div>
  );
}
