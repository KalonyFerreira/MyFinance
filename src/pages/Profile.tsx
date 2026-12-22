import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../lib/auth-context";
import { useFinance } from "../lib/finance-context";
import { supabase } from "../lib/supabase";
import { FIELD } from "../components/ui/styles";
import { Select } from "../components/ui/Select";
import { GOALS } from "../lib/constants";
import { DateField } from "../components/ui/DateField";
import { PasswordField } from "../components/ui/PasswordField";

const maskPhone = (s: string) => {
  const d = s.replace(/\D/g, "").slice(0, 11);
  return d.length > 7 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
};
const when = (iso?: string, time = false) => (iso ? new Date(iso)[time ? "toLocaleString" : "toLocaleDateString"]("pt-BR") : "—");
type Msg = { area: "p" | "s"; text: string; ok: boolean };

export default function Profile() {
  const { user, updatePassword } = useAuth();
  const { all, recurring, goals } = useFinance();
  const meta = (user?.user_metadata ?? {}) as { full_name?: string; phone?: string; birth?: string; job?: string; city?: string; uf?: string; goal?: string };
  const [f, setF] = useState({ name: meta.full_name ?? "", phone: meta.phone ?? "", birth: meta.birth ?? "", job: meta.job ?? "", city: meta.city ?? "", uf: meta.uf ?? "", goal: meta.goal ?? "" });
  const [pw, setPw] = useState({ a: "", b: "" });
  const [msg, setMsg] = useState<Msg | null>(null);
  const initials = (f.name || user?.email || "?").split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join("");

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (f.name.trim().split(/\s+/).filter(Boolean).length < 2 || f.phone.replace(/\D/g, "").length < 10 || !f.birth) return setMsg({ area: "p", ok: false, text: "Nome completo, telefone e data de nascimento são obrigatórios." });
    const { error } = await supabase.auth.updateUser({ data: { full_name: f.name.trim(), phone: f.phone, birth: f.birth, job: f.job.trim(), city: f.city.trim(), uf: f.uf, goal: f.goal } });
    setMsg({ area: "p", ok: !error, text: error ? "Não foi possível salvar. Tente de novo." : "Dados salvos." });
  };
  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.a.length < 6) return setMsg({ area: "s", ok: false, text: "A senha precisa ter pelo menos 6 caracteres." });
    if (pw.a !== pw.b) return setMsg({ area: "s", ok: false, text: "As senhas não conferem." });
    const r = await updatePassword(pw.a);
    if (r.error) return setMsg({ area: "s", ok: false, text: r.error });
    setPw({ a: "", b: "" });
    setMsg({ area: "s", ok: true, text: "Senha alterada com sucesso." });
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
            <input className={FIELD} placeholder="Profissão (opcional)" value={f.job} onChange={(e) => setF({ ...f, job: e.target.value })} />
            <div className="grid grid-cols-3 gap-3"><input className={`${FIELD} col-span-2`} placeholder="Cidade (opcional)" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /><input className={`${FIELD} uppercase`} placeholder="UF" maxLength={2} value={f.uf} onChange={(e) => setF({ ...f, uf: e.target.value.replace(/[^a-zA-Z]/g, "").toUpperCase() })} /></div>
            <div className="md:col-span-2"><Select value={f.goal || "Objetivo principal (opcional)"} options={GOALS} onChange={(g) => setF({ ...f, goal: g })} /></div>
          </div>
          {note("p")}
          <button className="rounded-xl bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-[#0b1020] transition active:scale-95">Salvar dados</button>
        </form>

        <form onSubmit={savePassword} className="card space-y-3 p-5">
          <p className="text-sm text-[var(--muted)]">Segurança: alterar senha</p>
          <div className="grid gap-3 md:grid-cols-2">
            <PasswordField autoComplete="new-password" placeholder="Nova senha" value={pw.a} onChange={(e) => setPw({ ...pw, a: e.target.value })} />
            <PasswordField autoComplete="new-password" placeholder="Repita a nova senha" value={pw.b} onChange={(e) => setPw({ ...pw, b: e.target.value })} />
          </div>
          <p className="text-xs text-[var(--muted)]">Use o ícone do olho para conferir o que está digitando. Uma senha já salva não pode ser exibida: ela é guardada criptografada, e por isso nem o app nem o Supabase conseguem mostrá-la. Se esquecer, use “Esqueci a senha” na tela de login.</p>
          {note("s")}
          <button className="rounded-xl bg-white/10 px-6 py-2.5 text-sm font-medium transition hover:bg-white/15 active:scale-95">Alterar senha</button>
        </form>
      </div>
    </div>
  );
}
