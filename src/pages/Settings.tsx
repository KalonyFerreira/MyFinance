import { useState } from "react";
import { useAuth } from "../lib/auth-context";
import { useFinance } from "../lib/finance-context";
import { supabase } from "../lib/supabase";
import { applyTheme, getTheme } from "../lib/theme";
import type { Theme } from "../lib/theme";
import { FIELD } from "../components/ui/styles";
import { Pills } from "../components/ui/Pills";
import { DevTools } from "../components/DevTools";

const THEMES: [Theme, string][] = [["dark", "Escuro"], ["light", "Claro"], ["system", "Sistema"]];

export default function Settings() {
  const { user, signOut } = useAuth();
  const fin = useFinance();
  const isDev = !!user?.email && user.email === (import.meta.env.VITE_DEV_EMAIL as string | undefined);
  const [theme, setTheme] = useState<Theme>(getTheme());
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const choose = (t: Theme) => { setTheme(t); applyTheme(t, true); supabase.auth.updateUser({ data: { theme: t } }); };
  const backup = () => {
    const data = { exportadoEm: new Date().toISOString(), transacoes: fin.all, orcamentos: fin.budgets, metas: fin.goals, agendados: fin.scheduled, cartoes: fin.cards, comprasCartao: fin.purchases, pagamentosFatura: fin.payments, recorrencias: fin.recurring };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    a.download = "myfinance-backup.json"; a.click(); URL.revokeObjectURL(a.href);
  };
  const wipe = async () => {
    setBusy(true); setMsg("");
    for (const table of ["card_payments", "card_installments", "card_purchases", "cards", "transactions", "bills", "recurring", "goals", "transfers", "accounts", "budgets"]) {
      const { error } = await supabase.from(table).delete().not("user_id", "is", null);
      if (error) { setBusy(false); setMsg("Não foi possível apagar tudo. Tente de novo."); return; }
    }
    window.location.reload();
  };
  const row = "flex flex-wrap items-center justify-between gap-3";
  const btn = "rounded-full bg-white/10 px-5 py-2 text-sm font-medium transition hover:bg-white/15 active:scale-95";

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="card space-y-4 p-5">
        <p className="text-sm text-[var(--muted)]">Aparência</p>
        <div className={row}><div><p className="text-sm font-medium">Tema</p><p className="text-xs text-[var(--muted)]">Escuro, claro ou o mesmo do seu aparelho. Fica salvo na sua conta.</p></div><Pills items={THEMES} value={theme} onChange={choose} id="theme" /></div>
      </div>

      <div className="card space-y-4 p-5">
        <p className="text-sm text-[var(--muted)]">Seus dados</p>
        <div className={row}><div><p className="text-sm font-medium">Backup completo (JSON)</p><p className="text-xs text-[var(--muted)]">Transações, orçamentos, metas, contas, transferências, vencimentos e recorrências.</p></div><button onClick={backup} className={btn}>Baixar backup</button></div>
      </div>

      <div className="card space-y-4 p-5">
        <p className="text-sm text-[var(--muted)]">Sessão</p>
        <div className={row}><div><p className="text-sm font-medium">Conta conectada</p><p className="text-xs text-[var(--muted)]">{user?.email}</p></div><button onClick={signOut} className={btn}>Sair</button></div>
        <div className={row}><div><p className="text-sm font-medium">Sair de todos os aparelhos</p><p className="text-xs text-[var(--muted)]">Útil se você entrou em um computador que não é seu.</p></div><button onClick={() => supabase.auth.signOut({ scope: "global" })} className={btn}>Sair de todos</button></div>
      </div>

      <div className="card space-y-3 p-5">
        <p className="text-sm text-[var(--muted)]">Atalhos de teclado</p>
        <p className="text-sm"><kbd className="rounded bg-white/10 px-1.5">N</kbd> nova transação · <kbd className="rounded bg-white/10 px-1.5">Esc</kbd> fechar janelas</p>
      </div>

      {isDev && <DevTools />}

      <div className="card space-y-3 border-[var(--neg)]/40 p-5">
        <p className="text-sm text-[var(--neg)]">Zona de perigo</p>
        <p className="text-sm font-medium">Apagar todos os meus dados financeiros</p>
        <p className="text-xs text-[var(--muted)]">Remove transações, contas, metas, orçamentos, vencimentos e recorrências. Sua conta de acesso continua existindo. Não dá para desfazer: baixe o backup antes.</p>
        <div className="flex flex-wrap gap-3">
          <input className={`${FIELD} max-w-xs`} placeholder="Digite APAGAR para confirmar" value={typed} onChange={(e) => setTyped(e.target.value)} />
          <button disabled={typed !== "APAGAR" || busy} onClick={wipe} className="rounded-full bg-[var(--neg)]/20 px-5 py-2 text-sm font-medium text-[var(--neg)] transition active:scale-95 disabled:opacity-40">{busy ? "Apagando..." : "Apagar tudo"}</button>
        </div>
        {msg && <p className="text-sm text-[var(--neg)]">{msg}</p>}
      </div>

      <p className="pb-4 text-center text-xs text-[var(--muted)]">MyFinance · React, TypeScript, Tailwind, Framer Motion e Supabase</p>
    </div>
  );
}
