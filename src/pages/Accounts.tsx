import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Trash2, X } from "lucide-react";
import { EASE } from "../lib/constants";
import { brl } from "../lib/format";
import { useFinance } from "../lib/finance-context";
import { FIELD } from "../components/ui/styles";
import { Select } from "../components/ui/Select";
import { Money } from "../components/ui/Money";
import { empty } from "../components/ui/Empty";

const KINDS = ["Conta corrente", "Poupança", "Carteira", "Investimento"];
const num = (s: string) => parseFloat(s.replace(",", "."));

export default function Accounts() {
  const { accounts, transfers, balances, addAccount, delAccount, transfer, delTransfer } = useFinance();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", kind: KINDS[0], initial: "" });
  const [tf, setTf] = useState({ from: "", to: "", amount: "", note: "" });
  const [confirm, setConfirm] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const total = accounts.reduce((s, a) => s + (balances[a.id] ?? 0), 0);
  const nameOf = (id: string) => accounts.find((a) => a.id === id)?.name ?? "Conta removida";
  const from = tf.from || accounts[0]?.id || "";
  const to = tf.to || accounts[1]?.id || "";

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const name = form.name.trim();
    const initial = form.initial ? num(form.initial) : 0;
    if (!name || Number.isNaN(initial)) { setErr("Informe um nome e um saldo inicial válido."); return; }
    if (accounts.some((a) => a.name.toLowerCase() === name.toLowerCase())) { setErr("Já existe uma conta com esse nome."); return; }
    addAccount(name, form.kind, initial);
    setForm({ name: "", kind: KINDS[0], initial: "" }); setErr(""); setOpen(false);
  };
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const v = num(tf.amount);
    if (!from || !to || from === to || !(v > 0)) { setErr("Escolha duas contas diferentes e um valor maior que zero."); return; }
    transfer(from, to, v, tf.note.trim());
    setTf({ from: "", to: "", amount: "", note: "" }); setErr("");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div><p className="text-sm text-[var(--muted)]">Patrimônio nas contas</p><p className="text-3xl font-semibold"><Money value={total} /></p></div>
        <button onClick={() => { setOpen(!open); setErr(""); }} className="rounded-full bg-white/10 px-5 py-2 text-sm font-medium transition hover:bg-white/15 active:scale-95">{open ? "Cancelar" : "Nova conta"}</button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.form onSubmit={create} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease: EASE }} className="card">
            <div className="grid gap-3 p-5 md:grid-cols-3">
              <input className={FIELD} placeholder="Nome (ex.: Nubank, Carteira)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Select value={form.kind} options={KINDS} onChange={(k) => setForm({ ...form, kind: k })} />
              <input className={FIELD} placeholder="Saldo inicial (opcional)" inputMode="decimal" value={form.initial} onChange={(e) => setForm({ ...form, initial: e.target.value })} />
              <button className="rounded-xl bg-[var(--accent)] py-2.5 text-sm font-semibold text-[#0b1020] transition active:scale-95 md:col-span-3">Criar conta</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
      {err && <p className="text-sm text-[var(--neg)]">{err}</p>}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <AnimatePresence initial={false}>
          {accounts.map((a) => (
            <motion.div key={a.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3, ease: EASE }} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div><p className="font-medium">{a.name}</p><p className="text-xs text-[var(--muted)]">{a.kind}</p></div>
                {confirm === a.id ? (
                  <div className="flex gap-2 text-xs">
                    <button onClick={() => { delAccount(a); setConfirm(null); }} className="rounded-lg bg-[var(--neg)]/20 px-2.5 py-1.5 text-[var(--neg)]">Confirmar exclusão</button>
                    <button onClick={() => setConfirm(null)} className="rounded-lg px-2.5 py-1.5 text-[var(--muted)] hover:bg-white/10">Cancelar</button>
                  </div>
                ) : (
                  <button onClick={() => setConfirm(a.id)} aria-label={`Excluir conta ${a.name}`} className="rounded-lg p-2 text-[var(--muted)] hover:bg-white/10 hover:text-white"><Trash2 size={16} /></button>
                )}
              </div>
              <p className={`mt-4 text-2xl font-semibold ${(balances[a.id] ?? 0) < 0 ? "text-[var(--neg)]" : ""}`}><Money value={balances[a.id] ?? 0} /></p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {accounts.length === 0 && !open && empty("Nenhuma conta ainda. Crie a primeira em “Nova conta”.")}

      {accounts.length >= 2 && (
        <form onSubmit={send} className="card space-y-3 p-5">
          <p className="text-sm text-[var(--muted)]">Transferir entre contas (não conta como receita nem despesa)</p>
          <div className="grid gap-3 md:grid-cols-2">
            <Select value={nameOf(from)} options={accounts.map((a) => a.name)} onChange={(n) => setTf({ ...tf, from: accounts.find((a) => a.name === n)!.id })} />
            <Select value={nameOf(to)} options={accounts.map((a) => a.name)} onChange={(n) => setTf({ ...tf, to: accounts.find((a) => a.name === n)!.id })} />
            <input className={FIELD} placeholder="Valor" inputMode="decimal" value={tf.amount} onChange={(e) => setTf({ ...tf, amount: e.target.value })} />
            <input className={FIELD} placeholder="Observação (opcional)" value={tf.note} onChange={(e) => setTf({ ...tf, note: e.target.value })} />
          </div>
          <button className="w-full rounded-xl bg-[var(--accent)] py-2.5 text-sm font-semibold text-[#0b1020] transition active:scale-95">Transferir</button>
        </form>
      )}

      {transfers.length > 0 && (
        <div className="card p-5">
          <p className="mb-2 text-sm text-[var(--muted)]">Últimas transferências</p>
          <ul>
            <AnimatePresence initial={false}>
              {transfers.slice(0, 8).map((x) => (
                <motion.li key={x.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: 24 }} className="group flex items-center justify-between rounded-2xl px-3 py-2.5 text-sm hover:bg-white/5">
                  <div>
                    <p className="flex items-center gap-2">{nameOf(x.from)} <ArrowRight size={14} className="text-[var(--muted)]" /> {nameOf(x.to)}</p>
                    <p className="text-xs text-[var(--muted)]">{x.date.split("-").reverse().join("/")}{x.note && ` · ${x.note}`}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span>{brl(x.amount)}</span>
                    <button onClick={() => delTransfer(x)} aria-label="Excluir transferência" className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-white/10 hover:text-white lg:opacity-0 lg:group-hover:opacity-100"><X size={15} /></button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      )}
    </div>
  );
}
