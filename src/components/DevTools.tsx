import { useState } from "react";
import { useAuth } from "../lib/auth-context";
import { useFinance } from "../lib/finance-context";
import { supabase } from "../lib/supabase";

export function DevTools() {
  const { user } = useAuth();
  const f = useFinance();
  const [ping, setPing] = useState("");
  const [copied, setCopied] = useState(false);
  const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? "";
  const rows: [string, string | number][] = [
    ["Modo", import.meta.env.MODE], ["Projeto Supabase", url.replace("https://", "")], ["ID do usuário", user?.id ?? "—"],
    ["Transações realizadas", f.all.length], ["Lançamentos futuros", f.scheduled.length], ["Metas", f.goals.length], ["Cartões", f.cards.length], ["Faturas", f.invoices.length],
    ["Orçamentos", Object.keys(f.budgets).length], ["Recorrências", f.recurring.length],
  ];
  const test = async () => {
    setPing("testando...");
    const t = performance.now();
    const { error } = await supabase.from("budgets").select("category", { count: "exact", head: true });
    setPing(error ? `erro: ${error.message}` : `${Math.round(performance.now() - t)} ms`);
  };
  const copy = async () => {
    await navigator.clipboard.writeText(JSON.stringify(Object.fromEntries(rows), null, 2));
    setCopied(true); setTimeout(() => setCopied(false), 1800);
  };
  const btn = "rounded-full bg-white/10 px-4 py-1.5 text-sm transition hover:bg-white/15 active:scale-95";
  return (
    <div className="card space-y-3 p-5">
      <p className="text-sm text-[var(--muted)]">Ferramentas de desenvolvedor</p>
      <dl className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
        {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-[var(--muted)]">{k}</dt><dd className="min-w-0 truncate text-right">{v}</dd></div>)}
      </dl>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={test} className={btn}>Testar conexão</button>
        <button onClick={copy} className={btn}>{copied ? "Copiado" : "Copiar diagnóstico"}</button>
        {ping && <span className="text-sm text-[var(--muted)]">{ping}</span>}
      </div>
    </div>
  );
}
