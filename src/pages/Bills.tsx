import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { Kind } from "../lib/types";
import { EASE, INC, OUT } from "../lib/constants";
import { brl } from "../lib/format";
import { useFinance } from "../lib/finance-context";
import { FIELD } from "../components/ui/styles";
import { DateField } from "../components/ui/DateField";
import { Pills } from "../components/ui/Pills";
import { Select } from "../components/ui/Select";
import { empty } from "../components/ui/Empty";

const today = () => new Date().toLocaleDateString("sv-SE");
const diff = (d: string) => Math.round((new Date(`${d}T00:00:00`).getTime() - new Date(`${today()}T00:00:00`).getTime()) / 864e5);
const br = (d: string) => d.split("-").reverse().join("/");

export default function Bills() {
  const { bills, addBill, payBill, delBill, outCats } = useFinance();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ type: "out" as Kind, desc: "", value: "", cat: "Moradia", due: today() });
  const [err, setErr] = useState("");
  const pending = bills.filter((b) => !b.paid).sort((a, b) => a.due.localeCompare(b.due));
  const done = bills.filter((b) => b.paid).sort((a, b) => b.due.localeCompare(a.due)).slice(0, 5);

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const value = parseFloat(f.value.replace(",", "."));
    if (!f.desc.trim() || !(value > 0) || !f.due) { setErr("Informe descrição, valor e data de vencimento."); return; }
    addBill({ desc: f.desc.trim(), value, type: f.type, cat: f.cat, due: f.due, acc: null });
    setF({ ...f, desc: "", value: "" }); setErr(""); setOpen(false);
  };
  const chip = (d: number) => d < 0 ? ["text-[var(--neg)] bg-[var(--neg)]/15", `Atrasada há ${-d} d`] : d === 0 ? ["text-[var(--warn)] bg-[var(--warn)]/15", "Vence hoje"] : d <= 3 ? ["text-[var(--warn)] bg-[var(--warn)]/15", `Em ${d} d`] : ["text-[var(--muted)] bg-white/5", `Em ${d} d`];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--muted)]">{pending.length} pendente(s)</p>
        <button onClick={() => { setOpen(!open); setErr(""); }} className="rounded-full bg-white/10 px-5 py-2 text-sm font-medium transition hover:bg-white/15 active:scale-95">{open ? "Cancelar" : "Novo vencimento"}</button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.form onSubmit={create} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease: EASE }} className="card">
            <div className="grid gap-3 p-5 md:grid-cols-2">
              <div className="md:col-span-2"><Pills<Kind> items={[["out", "A pagar"], ["in", "A receber"]]} value={f.type} onChange={(t) => setF({ ...f, type: t, cat: t === "out" ? OUT[0] : INC[0] })} id="billtype" /></div>
              <input className={FIELD} placeholder="Descrição (ex.: Internet)" value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} />
              <input className={FIELD} placeholder="Valor" inputMode="decimal" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} />
              <Select value={f.cat} options={f.type === "out" ? outCats : INC} onChange={(c) => setF({ ...f, cat: c })} />
              <DateField label="Vencimento" value={f.due} onChange={(v) => setF({ ...f, due: v })} />
              {err && <p className="text-sm text-[var(--neg)] md:col-span-2">{err}</p>}
              <button className="rounded-xl bg-[var(--accent)] py-2.5 text-sm font-semibold text-[#0b1020] transition active:scale-95 md:col-span-2">Cadastrar</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="card p-5">
        <ul>
          <AnimatePresence initial={false}>
            {pending.map((b) => {
              const [tone, label] = chip(diff(b.due));
              return (
                <motion.li key={b.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.3, ease: EASE }} className="group flex flex-wrap items-center justify-between gap-3 rounded-2xl px-3 py-3 hover:bg-white/5">
                  <div>
                    <p className="text-sm font-medium">{b.desc}</p>
                    <p className="text-xs text-[var(--muted)]">{b.type === "out" ? "A pagar" : "A receber"} · {br(b.due)} · {b.cat}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs ${tone}`}>{label}</span>
                    <span className={`text-sm font-medium ${b.type === "in" ? "text-[var(--pos)]" : "text-[var(--neg)]"}`}>{brl(b.value)}</span>
                    <button onClick={() => payBill(b)} className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium transition hover:bg-white/15 active:scale-95">{b.type === "out" ? "Pagar" : "Receber"}</button>
                    <button onClick={() => delBill(b)} aria-label={`Excluir ${b.desc}`} className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-white/10 hover:text-white lg:opacity-0 lg:group-hover:opacity-100"><X size={15} /></button>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        {pending.length === 0 && empty("Nenhum vencimento pendente. Cadastre contas a pagar ou a receber.")}
      </div>

      {done.length > 0 && (
        <div className="card p-5">
          <p className="mb-2 text-sm text-[var(--muted)]">Histórico recente</p>
          <ul className="space-y-1 text-sm text-[var(--muted)]">
            {done.map((b) => <li key={b.id} className="flex justify-between"><span>{b.desc} · {br(b.due)}</span><span>{b.type === "out" ? "Pago" : "Recebido"} · {brl(b.value)}</span></li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
