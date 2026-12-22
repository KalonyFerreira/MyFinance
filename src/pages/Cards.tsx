import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { EASE } from "../lib/constants";
import { splitAmount } from "../lib/cards";
import { brl } from "../lib/format";
import { useFinance } from "../lib/finance-context";
import { FIELD } from "../components/ui/styles";
import { DateField } from "../components/ui/DateField";
import { Select } from "../components/ui/Select";
import { empty } from "../components/ui/Empty";

const today = () => new Date().toLocaleDateString("sv-SE");
const num = (s: string) => parseFloat(s.replace(",", "."));
const PARCELAS = Array.from({ length: 24 }, (_, i) => (i === 0 ? "À vista (1x)" : `${i + 1}x`));

export default function Cards() {
  const { cards, purchases, invoices, outCats, addCard, delCard, addPurchase, delPurchase } = useFinance();
  const [showCard, setShowCard] = useState(false);
  const [showBuy, setShowBuy] = useState(false);
  const [c, setC] = useState({ name: "", closing: "", due: "" });
  const [b, setB] = useState({ card: "", desc: "", total: "", n: "À vista (1x)", cat: "Mercado", date: today() });
  const [confirm, setConfirm] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const cardId = b.card || cards[0]?.id || "";
  const n = PARCELAS.indexOf(b.n) + 1;
  const total = num(b.total);
  const preview = total > 0 && n > 1 ? (() => { const p = splitAmount(total, n); return p[0] === p[n - 1] ? `${n}x de ${brl(p[0])}` : `${n - 1}x de ${brl(p[0])} + 1x de ${brl(p[n - 1])}`; })() : "";

  const createCard = (e: React.FormEvent) => {
    e.preventDefault();
    const cl = Number(c.closing), du = Number(c.due);
    if (!c.name.trim() || !(cl >= 1 && cl <= 28) || !(du >= 1 && du <= 28)) return setErr("Informe o nome e os dias de fechamento e vencimento (1 a 28).");
    if (!addCard(c.name.trim(), cl, du)) return setErr("Já existe um cartão com esse nome.");
    setC({ name: "", closing: "", due: "" }); setErr(""); setShowCard(false);
  };
  const buy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addPurchase({ card: cardId, desc: b.desc, cat: b.cat, total, n, date: b.date })) return setErr("Informe descrição, valor maior que zero e a data da compra.");
    setB({ ...b, desc: "", total: "", n: "À vista (1x)" }); setErr(""); setShowBuy(false);
  };
  const btn = "rounded-full bg-white/10 px-5 py-2 text-sm font-medium transition hover:bg-white/15 active:scale-95";
  const form = "card max-w-3xl overflow-hidden";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-end gap-2">
        <button onClick={() => { setShowCard(!showCard); setShowBuy(false); setErr(""); }} className={btn}>{showCard ? "Cancelar" : "Novo cartão"}</button>
        {cards.length > 0 && <button onClick={() => { setShowBuy(!showBuy); setShowCard(false); setErr(""); }} className={btn}>{showBuy ? "Cancelar" : "Nova compra"}</button>}
      </div>
      <AnimatePresence>
        {showCard && (
          <motion.form onSubmit={createCard} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease: EASE }} className={form}>
            <div className="grid gap-3 p-5 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
              <input className={FIELD} placeholder="Nome (ex.: Nubank)" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} />
              <input className={FIELD} placeholder="Dia do fechamento" inputMode="numeric" value={c.closing} onChange={(e) => setC({ ...c, closing: e.target.value.replace(/\D/g, "").slice(0, 2) })} />
              <input className={FIELD} placeholder="Dia do vencimento" inputMode="numeric" value={c.due} onChange={(e) => setC({ ...c, due: e.target.value.replace(/\D/g, "").slice(0, 2) })} />
              {err && <p className="text-sm text-[var(--neg)] md:col-span-3">{err}</p>}
              <button className="btn-glow py-2.5 text-sm md:col-span-3">Criar cartão</button>
            </div>
          </motion.form>
        )}
        {showBuy && (
          <motion.form onSubmit={buy} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease: EASE }} className={form}>
            <div className="grid gap-3 p-5 md:grid-cols-2">
              <Select value={cards.find((x) => x.id === cardId)?.name ?? ""} options={cards.map((x) => x.name)} onChange={(name) => setB({ ...b, card: cards.find((x) => x.name === name)!.id })} />
              <DateField label="Data da compra" value={b.date} onChange={(v) => setB({ ...b, date: v })} />
              <input className={`${FIELD} md:col-span-2`} placeholder="Descrição (ex.: Notebook)" value={b.desc} onChange={(e) => setB({ ...b, desc: e.target.value })} />
              <input className={FIELD} placeholder="Valor total" inputMode="decimal" value={b.total} onChange={(e) => setB({ ...b, total: e.target.value })} />
              <Select value={b.n} options={PARCELAS} onChange={(v) => setB({ ...b, n: v })} />
              <Select value={b.cat} options={outCats} onChange={(v) => setB({ ...b, cat: v })} />
              {preview && <p className="self-center text-sm text-[var(--muted)]">{preview}</p>}
              {err && <p className="text-sm text-[var(--neg)] md:col-span-2">{err}</p>}
              <button className="btn-glow py-2.5 text-sm md:col-span-2">Registrar compra</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <AnimatePresence initial={false}>
          {cards.map((k) => {
            const next = invoices.find((i) => i.card.id === k.id && i.remaining > 0);
            return (
              <motion.div key={k.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="card p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0"><p className="truncate font-medium">{k.name}</p><p className="text-xs text-[var(--muted)]">Fecha dia {k.closing} · vence dia {k.due}</p></div>
                  {confirm === k.id ? (
                    <div className="flex gap-2 text-xs"><button onClick={() => { delCard(k); setConfirm(null); }} className="rounded-lg bg-[var(--neg)]/20 px-2.5 py-1.5 text-[var(--neg)]">Excluir tudo</button><button onClick={() => setConfirm(null)} className="rounded-lg px-2.5 py-1.5 text-[var(--muted)]">Não</button></div>
                  ) : <button onClick={() => setConfirm(k.id)} aria-label={`Excluir cartão ${k.name}`} className="rounded-lg p-2 text-[var(--muted)] hover:bg-white/10 hover:text-white"><Trash2 size={16} /></button>}
                </div>
                <p className="mt-3 text-sm text-[var(--muted)]">{next ? <>Próxima fatura: <span className="font-medium text-[var(--text)]">{brl(next.remaining)}</span> · vence {next.due.split("-").reverse().join("/")}</> : "Nenhuma fatura em aberto"}</p>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      {cards.length === 0 && !showCard && empty("Nenhum cartão. Cadastre o primeiro em “Novo cartão”.")}

      {purchases.length > 0 && (
        <div className="card p-5">
          <p className="mb-2 text-sm font-medium">Compras recentes</p>
          <ul>
            <AnimatePresence initial={false}>
              {purchases.slice(0, 10).map((p) => (
                <motion.li key={p.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: 24 }} className="group flex items-center justify-between gap-3 rounded-2xl px-3 py-2.5 hover:bg-white/5">
                  <div className="min-w-0"><p className="truncate text-sm font-medium">{p.desc}</p><p className="text-xs text-[var(--muted)]">{cards.find((x) => x.id === p.card)?.name} · {p.cat} · {p.date.split("-").reverse().join("/")} · {p.n > 1 ? `${p.n}x de ${brl(p.total / p.n)}` : "à vista"}</p></div>
                  <div className="flex shrink-0 items-center gap-2"><span className="text-sm font-medium text-[var(--neg)]">{brl(p.total)}</span><button onClick={() => delPurchase(p)} aria-label={`Excluir compra ${p.desc}`} className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-white/10 hover:text-white lg:opacity-0 lg:group-hover:opacity-100"><Trash2 size={15} /></button></div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      )}
    </div>
  );
}
