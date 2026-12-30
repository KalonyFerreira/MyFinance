import { useState } from "react";
import { Navigate } from "react-router-dom";
import { isAdmin, useAuth } from "../lib/auth-context";
import { supabase } from "../lib/supabase";
import { buildDemo } from "../lib/demo";
import { uid } from "../lib/uid";
import { DevTools } from "../components/DevTools";
import { FIELD } from "../components/ui/styles";

const WIPE = ["card_payments", "card_installments", "card_purchases", "cards", "transactions", "bills", "recurring", "goals", "transfers", "accounts"];

export default function Admin() {
  const { user } = useAuth();
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  if (!isAdmin(user)) return <Navigate to="/" replace />;
  const user_id = user!.id;

  const generate = async () => {
    setBusy(true); setMsg("Apagando dados atuais...");
    for (const table of WIPE) {
      const { error } = await supabase.from(table).delete().not("user_id", "is", null);
      if (error) { setBusy(false); return setMsg(`Falhou ao limpar ${table}: ${error.message}`); }
    }
    const d = buildDemo(new Date().toLocaleDateString("sv-SE"), uid);
    const steps: [string, object[]][] = [
      ["recurring", d.recurring.map((r) => ({ id: r.id, user_id, description: r.desc, amount: r.value, type: r.type, category: r.cat, frequency: r.freq, start_date: r.start, end_date: r.end, last_generated: r.last, account_id: null }))],
      ["cards", [{ id: d.card.id, user_id, name: d.card.name, closing_day: d.card.closing, due_day: d.card.due }]],
      ["card_purchases", d.purchases.map((p) => ({ id: p.id, user_id, card_id: p.card, description: p.desc, category: p.cat, total: p.total, installments: p.n, purchase_date: p.date }))],
      ["card_installments", d.installments.map((i) => ({ id: i.id, user_id, purchase_id: i.purchase, card_id: i.card, number: i.num, amount: i.amount, invoice_month: i.month }))],
      ["card_payments", d.payments.map((p) => ({ id: p.id, user_id, card_id: p.card, invoice_month: p.month, amount: p.amount, paid_at: p.date }))],
      ["transactions", d.txs.map((t) => ({ id: t.id, user_id, description: t.desc, amount: t.value, type: t.type, category: t.cat, date: t.date, status: t.status, due_date: t.due, paid_at: t.status === "paid" ? t.date : null, recurring_id: t.rec }))],
      ["goals", d.goals.map((g) => ({ id: g.id, user_id, name: g.name, target: g.target, deadline: g.deadline }))],
      ["goal_contributions", d.goals.flatMap((g) => g.contributions.map((c) => ({ id: c.id, goal_id: g.id, user_id, amount: c.amount, created_at: c.date })))],
    ];
    for (const [table, rows] of steps) {
      setMsg(`Gravando ${table}...`);
      const { error } = await supabase.from(table).insert(rows);
      if (error) { setBusy(false); return setMsg(`Falhou em ${table}: ${error.message}`); }
    }
    window.location.assign("/");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <p className="text-sm text-[var(--muted)]">Área restrita a administradores. O papel é concedido no servidor e não pode ser alterado pelo navegador.</p>
      <DevTools />
      <div className="card space-y-3 p-5">
        <p className="text-sm font-medium">Dados de teste (6 meses de uso)</p>
        <p className="text-xs leading-relaxed text-[var(--muted)]">Apaga os dados financeiros <b>desta conta</b> e cria seis meses de uso fictício: salário, aluguel e academia recorrentes, gastos variados, um cartão com compras à vista e parceladas (algumas atravessando o ano), faturas pagas, uma parcialmente, lançamentos futuros e duas metas com aportes. Os orçamentos são mantidos.</p>
        <div className="flex flex-wrap gap-3">
          <input className={`${FIELD} max-w-xs`} placeholder="Digite GERAR para confirmar" value={typed} onChange={(e) => setTyped(e.target.value)} />
          <button disabled={typed !== "GERAR" || busy} onClick={generate} className="btn-glow px-5 py-2 text-sm disabled:opacity-40">{busy ? "Gerando..." : "Gerar dados de teste"}</button>
        </div>
        {msg && <p className="text-sm text-[var(--muted)]">{msg}</p>}
      </div>
    </div>
  );
}
