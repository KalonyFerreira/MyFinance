import { useEffect, useState } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import type { Kind } from "../lib/types";
import { EASE, INC, OUT } from "../lib/constants";
import { useFinance } from "../lib/finance-context";
import { FIELD } from "./ui/styles";
import { Pills } from "./ui/Pills";
import { Select } from "./ui/Select";

export function NewTxModal() {
  const { modalOpen: open, setModalOpen: setOpen, accounts, outCats, add, editing, update } = useFinance();
  const [err, setErr] = useState("");
  const [form, setForm] = useState({ desc: "", value: "", type: "out" as Kind, cat: "Moradia", acc: "" });
  const shake = useAnimationControls();
  useEffect(() => {
    if (!open) return;
    setErr("");
    setForm(editing ? { desc: editing.desc, value: String(editing.value).replace(".", ","), type: editing.type, cat: editing.cat, acc: editing.acc ?? "" } : { desc: "", value: "", type: "out", cat: "Moradia", acc: "" });
  }, [open, editing]);
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const f = { ...form, acc: form.acc || null };
    if (!(editing ? update(editing.id, f) : add(f))) {
      setErr("Informe uma descrição e um valor maior que zero.");
      shake.start({ x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.4 } });
      return;
    }
    setForm({ desc: "", value: "", type: "out", cat: "Moradia", acc: "" }); setErr("");
  };
  return (
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-40 grid place-items-center bg-black/35" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.form onSubmit={save} onClick={(e) => e.stopPropagation()} initial={{ opacity: 0, scale: 0.94, y: 14 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.28, ease: EASE }} className="sheet w-[min(26rem,calc(100vw-2rem))] rounded-3xl p-6">
              <h2 className="mb-4 text-lg font-semibold">{editing ? "Editar transação" : "Nova transação"}</h2>
              <motion.div animate={shake} className="space-y-3">
                <Pills<Kind> items={[["out", "Despesa"], ["in", "Receita"]]} value={form.type} onChange={(t) => setForm({ ...form, type: t, cat: t === "out" ? OUT[0] : INC[0] })} id="seg" />
                <input autoFocus className={FIELD} placeholder="Descrição" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} />
                <input className={FIELD} placeholder="Valor (ex.: 49,90)" inputMode="decimal" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
                <Select value={form.cat} options={form.type === "out" ? outCats : INC} onChange={(c) => setForm({ ...form, cat: c })} />
                {accounts.length > 0 && (
                  <Select value={accounts.find((a) => a.id === form.acc)?.name ?? "Sem conta"} options={["Sem conta", ...accounts.map((a) => a.name)]} onChange={(n) => setForm({ ...form, acc: accounts.find((a) => a.name === n)?.id ?? "" })} />
                )}
              </motion.div>
              <AnimatePresence>{err && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-3 text-sm text-[var(--neg)]">{err}</motion.p>}</AnimatePresence>
              <button className="mt-4 w-full rounded-xl bg-[var(--accent)] py-2.5 font-semibold text-[#0b1020] transition hover:brightness-110 active:scale-95">Salvar transação</button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
  );
}
