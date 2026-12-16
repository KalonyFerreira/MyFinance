import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import type { Freq, Kind } from "../lib/types";
import { EASE, INC, OUT } from "../lib/constants";
import { brl } from "../lib/format";
import { useFinance } from "../lib/finance-context";
import { FIELD } from "../components/ui/styles";
import { Pills } from "../components/ui/Pills";
import { Select } from "../components/ui/Select";
import { empty } from "../components/ui/Empty";

const FREQ: [Freq, string][] = [["monthly", "Mensal"], ["weekly", "Semanal"], ["yearly", "Anual"]];
const label = (f: Freq) => FREQ.find(([k]) => k === f)![1];
const br = (d: string) => d.split("-").reverse().join("/");

export default function Recurring() {
  const { recurring, addRecurring, delRecurring, pending, generate } = useFinance();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ type: "out" as Kind, desc: "", value: "", cat: "Moradia", freq: "monthly" as Freq, start: new Date().toLocaleDateString("sv-SE"), end: "" });
  const [confirm, setConfirm] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const count = pending.reduce((s, p) => s + p.dates.length, 0);

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const value = parseFloat(f.value.replace(",", "."));
    if (!f.desc.trim() || !(value > 0) || !f.start) { setErr("Informe descrição, valor e data de início."); return; }
    if (f.end && f.end < f.start) { setErr("O término precisa ser depois do início."); return; }
    addRecurring({ desc: f.desc.trim(), value, type: f.type, cat: f.cat, freq: f.freq, start: f.start, end: f.end || null, acc: null });
    setF({ ...f, desc: "", value: "", end: "" }); setErr(""); setOpen(false);
  };

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {count > 0 && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="card flex flex-wrap items-center justify-between gap-3 border-[var(--accent)]/40 p-5">
            <div>
              <p className="font-medium">{count} lançamento(s) pronto(s) para gerar</p>
              <p className="text-xs text-[var(--muted)]">{pending.map((p) => `${p.r.desc} × ${p.dates.length}`).join(" · ")}</p>
            </div>
            <button onClick={generate} className="rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-[#0b1020] transition active:scale-95">Gerar agora</button>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex justify-end">
        <button onClick={() => { setOpen(!open); setErr(""); }} className="rounded-full bg-white/10 px-5 py-2 text-sm font-medium transition hover:bg-white/15 active:scale-95">{open ? "Cancelar" : "Nova recorrência"}</button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.form onSubmit={create} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease: EASE }} className="card">
            <div className="grid gap-3 p-5 md:grid-cols-2">
              <div className="md:col-span-2"><Pills<Kind> items={[["out", "Despesa"], ["in", "Receita"]]} value={f.type} onChange={(t) => setF({ ...f, type: t, cat: t === "out" ? OUT[0] : INC[0] })} id="rectype" /></div>
              <input className={FIELD} placeholder="Descrição (ex.: Aluguel, Salário)" value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} />
              <input className={FIELD} placeholder="Valor" inputMode="decimal" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} />
              <Select value={f.cat} options={f.type === "out" ? OUT : INC} onChange={(c) => setF({ ...f, cat: c })} />
              <Select value={label(f.freq)} options={FREQ.map(([, l]) => l)} onChange={(l) => setF({ ...f, freq: FREQ.find(([, x]) => x === l)![0] })} />
              <label className="text-xs text-[var(--muted)]">Início<input className={`${FIELD} mt-1`} type="date" value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} /></label>
              <label className="text-xs text-[var(--muted)]">Término (opcional)<input className={`${FIELD} mt-1`} type="date" value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })} /></label>
              {err && <p className="text-sm text-[var(--neg)] md:col-span-2">{err}</p>}
              <button className="rounded-xl bg-[var(--accent)] py-2.5 text-sm font-semibold text-[#0b1020] transition active:scale-95 md:col-span-2">Criar recorrência</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
      <div className="card p-5">
        <ul>
          <AnimatePresence initial={false}>
            {recurring.map((r) => (
              <motion.li key={r.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.3, ease: EASE }} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl px-3 py-3 hover:bg-white/5">
                <div>
                  <p className="text-sm font-medium">{r.desc}</p>
                  <p className="text-xs text-[var(--muted)]">{label(r.freq)} · desde {br(r.start)}{r.end && ` até ${br(r.end)}`} · {r.last ? `último lançamento ${br(r.last)}` : "nenhum lançamento ainda"}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm font-medium ${r.type === "in" ? "text-[var(--pos)]" : "text-[var(--neg)]"}`}>{brl(r.value)}</span>
                  {confirm === r.id ? (
                    <div className="flex gap-2 text-xs">
                      <button onClick={() => { delRecurring(r); setConfirm(null); }} className="rounded-lg bg-[var(--neg)]/20 px-2.5 py-1.5 text-[var(--neg)]">Confirmar exclusão</button>
                      <button onClick={() => setConfirm(null)} className="rounded-lg px-2.5 py-1.5 text-[var(--muted)] hover:bg-white/10">Cancelar</button>
                    </div>
                  ) : (
                    <button onClick={() => setConfirm(r.id)} aria-label={`Excluir ${r.desc}`} className="rounded-lg p-2 text-[var(--muted)] hover:bg-white/10 hover:text-white"><Trash2 size={16} /></button>
                  )}
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {recurring.length === 0 && empty("Nenhuma recorrência. Cadastre salário, aluguel e assinaturas para gerar os lançamentos automaticamente.")}
      </div>
    </div>
  );
}
