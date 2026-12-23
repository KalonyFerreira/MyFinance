import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, X } from "lucide-react";
import type { Invoice } from "../lib/types";
import { EASE } from "../lib/constants";
import { brl } from "../lib/format";
import { useFinance } from "../lib/finance-context";
import { FIELD } from "../components/ui/styles";
import { Pills } from "../components/ui/Pills";
import { ScrollRow } from "../components/ui/ScrollRow";
import { empty } from "../components/ui/Empty";

const FILTERS: [string, string][] = [["due", "Em aberto"], ["future", "Futuras"], ["paid", "Pagas"]];
const LABEL: Record<Invoice["state"], string> = { open: "Aberta", closed: "Fechada", future: "Futura", partial: "Parcial", paid: "Paga", overdue: "Atrasada" };
const TONE: Record<Invoice["state"], string> = { open: "text-[var(--accent)] bg-[var(--accent)]/15", closed: "text-[var(--warn)] bg-[var(--warn)]/15", future: "text-[var(--muted)] bg-white/5", partial: "text-[var(--warn)] bg-[var(--warn)]/15", paid: "text-[var(--pos)] bg-[var(--pos)]/15", overdue: "text-[var(--neg)] bg-[var(--neg)]/15" };
const br = (d: string) => d.split("-").reverse().join("/");
const monthLabel = (m: string) => new Date(Number(m.slice(0, 4)), Number(m.slice(5)) - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });

export default function Invoices() {
  const { invoices, payInvoice, delPayment } = useFinance();
  const [f, setF] = useState("due");
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [payKey, setPayKey] = useState<string | null>(null);
  const [amt, setAmt] = useState("");
  const [err, setErr] = useState("");
  const shown = invoices.filter((i) => (f === "paid" ? i.state === "paid" : f === "future" ? i.phase === "future" && i.remaining > 0 : i.phase !== "future" && i.remaining > 0));
  const start = (i: Invoice) => { setPayKey(i.key); setAmt(String(i.remaining).replace(".", ",")); setErr(""); };
  const confirm = (i: Invoice) => {
    if (!payInvoice(i, parseFloat(amt.replace(",", ".")))) return setErr(`Informe um valor entre R$ 0,01 e ${brl(i.remaining)}.`);
    setPayKey(null);
  };

  return (
    <div className="space-y-4">
      <ScrollRow><Pills items={FILTERS} value={f} onChange={setF} id="invf" /></ScrollRow>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <AnimatePresence initial={false}>
          {shown.map((i) => (
            <motion.div key={i.key} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.3, ease: EASE }} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0"><p className="truncate font-medium">{i.card.name}</p><p className="text-xs capitalize text-[var(--muted)]">{monthLabel(i.month)}</p></div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs ${TONE[i.state]}`}>{LABEL[i.state]}</span>
              </div>
              <p className="mt-3 text-2xl font-semibold">{brl(i.remaining)}<span className="ml-2 text-xs font-normal text-[var(--muted)]">restante</span></p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full bg-[var(--pos)]" initial={false} animate={{ width: `${i.total ? (i.paid / i.total) * 100 : 0}%` }} transition={{ duration: 0.6, ease: EASE }} /></div>
              <p className="mt-2 text-xs text-[var(--muted)]">Total {brl(i.total)} · pago {brl(i.paid)} · fecha {br(i.closing)} · vence {br(i.due)}</p>
              <div className="mt-3 flex items-center gap-2">
                {i.remaining > 0 && payKey !== i.key && <button onClick={() => start(i)} className="btn-glow px-4 py-2 text-sm">{i.phase === "future" ? "Antecipar" : "Pagar"}</button>}
                <button onClick={() => setOpenKey(openKey === i.key ? null : i.key)} className="ml-auto flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-[var(--muted)] hover:bg-white/10">Detalhes<ChevronDown size={14} className={openKey === i.key ? "rotate-180" : ""} /></button>
              </div>
              {payKey === i.key && (
                <div className="mt-3 space-y-2">
                  <div className="flex gap-2"><input className={FIELD} inputMode="decimal" aria-label="Valor a pagar" value={amt} onChange={(e) => setAmt(e.target.value)} /><button onClick={() => confirm(i)} className="btn-glow shrink-0 px-4 text-sm">Confirmar</button><button onClick={() => setPayKey(null)} className="shrink-0 rounded-full px-3 text-sm text-[var(--muted)] hover:bg-white/10">Cancelar</button></div>
                  <p className="text-xs text-[var(--muted)]">Valor total ou parcial. O que sobrar continua em aberto.</p>
                  {err && <p className="text-sm text-[var(--neg)]">{err}</p>}
                </div>
              )}
              <AnimatePresence>
                {openKey === i.key && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <ul className="mt-3 space-y-1.5 border-t border-[var(--line)] pt-3 text-sm">
                      {i.items.map((it) => <li key={it.id} className="flex justify-between gap-3"><span className="truncate">{it.purchase.desc}{it.purchase.n > 1 ? ` · ${it.num}/${it.purchase.n}` : ""}</span><span className="shrink-0">{brl(it.amount)}</span></li>)}
                    </ul>
                    {i.payments.length > 0 && (
                      <ul className="mt-3 space-y-1.5 border-t border-[var(--line)] pt-3 text-xs text-[var(--muted)]">
                        {i.payments.map((p) => <li key={p.id} className="flex items-center justify-between gap-3"><span>Pago em {br(p.date)}</span><span className="flex items-center gap-2">{brl(p.amount)}<button onClick={() => delPayment(p)} aria-label="Desfazer pagamento" className="rounded p-1 hover:bg-white/10 hover:text-white"><X size={13} /></button></span></li>)}
                      </ul>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {shown.length === 0 && empty(f === "paid" ? "Nenhuma fatura paga ainda." : "Nenhuma fatura aqui. Registre uma compra na aba Cartões.")}
    </div>
  );
}
