import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../lib/auth-context";
import { useFinance } from "../lib/finance-context";
import { supabase } from "../lib/supabase";
import { FIELD } from "../components/ui/styles";
import { Choice } from "../components/ui/Choice";
import { GOALS, ROUTINES, SPENDS } from "../lib/constants";
import { DateField } from "../components/ui/DateField";
import { PasswordField } from "../components/ui/PasswordField";
import { Strength } from "../components/ui/Strength";
import { passwordIssues } from "../lib/password";

const maskPhone = (s: string) => {
  const d = s.replace(/\D/g, "").slice(0, 11);
  return d.length > 7 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
};
const when = (iso?: string, time = false) => (iso ? new Date(iso)[time ? "toLocaleString" : "toLocaleDateString"]("pt-BR") : "—");
type Msg = { area: "p" | "s"; text: string; ok: boolean };

export default function Profile() {
  const { user, changePassword } = useAuth();
  const hasPassword = ((user?.app_metadata?.providers as string[] | undefined) ?? ["email"]).includes("email");
  const { all, recurring, goals } = useFinance();
  const meta = (user?.user_metadata ?? {}) as { full_name?: string; phone?: string; birth?: string; goal?: string; routine?: string; spend?: string };
  const [f, setF] = useState({ name: meta.full_name ?? "", phone: meta.phone ?? "", birth: meta.birth ?? "", goal: meta.goal ?? "", routine: meta.routine ?? "", spend: meta.spend ?? "" });
  const [pw, setPw] = useState({ cur: "", a: "", b: "" });
  const [msg, setMsg] = useState<Msg | null>(null);
  const initials = (f.name || user?.email || "?").split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join("");

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (f.name.trim().split(/\s+/).filter(Boolean).length < 2 || !f.birth || (f.phone && f.phone.replace(/\D/g, "").length < 10)) return setMsg({ area: "p", ok: false, text: "Informe nome completo e data de nascimento. O celular é opcional, mas precisa ter DDD." });
    const { error } = await supabase.auth.updateUser({ data: { full_name: f.name.trim(), phone: f.phone, birth: f.birth, goal: f.goal, routine: f.routine, spend: f.spend } });
    setMsg({ area: "p", ok: !error, text: error ? "Não foi possível salvar. Tente de novo." : "Dados salvos." });
  };
  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const issues = passwordIssues(pw.a);
    if (issues.length) return setMsg({ area: "s", ok: false, text: `A nova senha precisa ter ${issues.join(", ")}.` });
    if (pw.a !== pw.b) return setMsg({ area: "s", ok: false, text: "As senhas não conferem." });
    const r = await changePassword(pw.cur, pw.a);
    if (r.error) return setMsg({ area: "s", ok: false, text: r.error });
    setPw({ cur: "", a: "", b: "" });
    setMsg({ area: "s", ok: true, text: "Senha alterada. Os outros aparelhos foram desconectados." });
  };
  const note = (area: "p" | "s") => (
    <AnimatePresence>
      {msg?.area === area && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className={`text-sm ${msg.ok ? "text-[var(--pos)]" : "text-[var(--neg)]"}`}>{msg.text}</motion.p>}
    </AnimatePresence>
  );

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="card flex flex-col items-center p-6 text-center">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-[#7aa7ff] to-[#5fd0e0] text-2xl font-bold text-[#0b1020]">{initials}</div>
        <p className="mt-4 text-lg font-semibold">{f.name || "Sem nome"}</p>
        <p className="break-all text-sm text-[var(--muted)]">{user?.email}</p>
        <dl className="mt-6 w-full space-y-2 text-left text-sm">
          {[["Transações", all.length], ["Recorrências", recurring.length], ["Metas", goals.length]].map(([k, v]) => <div key={k} className="flex justify-between"><dt className="text-[var(--muted)]">{k}</dt><dd>{v}</dd></div>)}
          <div className="flex justify-between"><dt className="text-[var(--muted)]">Conta criada em</dt><dd>{when(user?.created_at)}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-[var(--muted)]">Último acesso</dt><dd className="text-right">{when(user?.last_sign_in_at, true)}</dd></div>
        </dl>
      </div>

      <div className="space-y-4 lg:col-span-2">
        <form onSubmit={saveProfile} className="card space-y-3 p-5">
          <p className="text-sm text-[var(--muted)]">Dados pessoais</p>
          <div className="grid gap-3 md:grid-cols-2">
            <input className={`${FIELD} md:col-span-2`} placeholder="Nome completo" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
            <input className={`${FIELD} opacity-70 md:col-span-2`} value={user?.email ?? ""} readOnly aria-label="E-mail (não editável)" />
            <input className={FIELD} placeholder="Telefone (DDD + número)" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: maskPhone(e.target.value) })} />
            <DateField label="Data de nascimento" value={f.birth} onChange={(v) => setF({ ...f, birth: v })} />
            <div className="space-y-4 md:col-span-2">
              <Choice label="Objetivo principal" options={GOALS} value={f.goal} onChange={(v) => setF({ ...f, goal: v })} />
              <Choice label="Rotina de acompanhamento" options={ROUTINES} value={f.routine} onChange={(v) => setF({ ...f, routine: v })} />
              <Choice label="Meio principal de gastos" options={SPENDS} value={f.spend} onChange={(v) => setF({ ...f, spend: v })} />
            </div>
          </div>
          {note("p")}
          <button className="rounded-xl bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-[#0b1020] transition active:scale-95">Salvar dados</button>
        </form>

        {hasPassword ? (
          <form onSubmit={savePassword} className="card space-y-3 p-5">
            <p className="text-sm text-[var(--muted)]">Segurança: alterar senha</p>
            <div className="grid max-w-md gap-3">
              <PasswordField autoComplete="current-password" placeholder="Senha atual" value={pw.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} required />
              <PasswordField autoComplete="new-password" placeholder="Nova senha" value={pw.a} onChange={(e) => setPw({ ...pw, a: e.target.value })} required />
              <Strength value={pw.a} />
              <PasswordField autoComplete="new-password" placeholder="Repita a nova senha" value={pw.b} onChange={(e) => setPw({ ...pw, b: e.target.value })} required />
            </div>
            <p className="text-xs leading-relaxed text-[var(--muted)]">Pedimos a senha atual para confirmar que é você. Ao salvar, os outros aparelhos são desconectados. Uma senha salva nunca pode ser exibida: ela é guardada criptografada. Se esquecer, use “Esqueci a senha” no login.</p>
            {note("s")}
            <button className="rounded-xl bg-white/10 px-6 py-2.5 text-sm font-medium transition hover:bg-white/15 active:scale-95">Alterar senha</button>
          </form>
        ) : (
          <div className="card p-5 text-sm text-[var(--muted)]">Você entra com Google ou Apple, então a senha é gerenciada por lá.</div>
        )}
      </div>
    </div>
  );
}
