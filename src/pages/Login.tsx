import { useState } from "react";
import logoMark from "../assets/logo-mark.png";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Gauge, Lock, Mail, Tags, Target } from "lucide-react";
import { EASE } from "../lib/constants";
import { useAuth } from "../lib/auth-context";
import { FIELD } from "../components/ui/styles";
import { PasswordField } from "../components/ui/PasswordField";
import { Logo } from "../components/Logo";
import { Aurora } from "../components/ui/Aurora";

type Mode = "in" | "up" | "reset";
const COPY: Record<Mode, [string, string, string]> = {
  in: ["Bem-vindo de volta", "Entre para acessar sua conta", "Entrar na conta"],
  up: ["Crie sua conta", "Leva menos de um minuto", "Criar conta"],
  reset: ["Recuperar senha", "Enviaremos um link para o seu e-mail", "Enviar link de recuperação"],
};
const FEATURES: [typeof Gauge, string][] = [[Gauge, "Visão geral instantânea"], [Tags, "Categorias e orçamentos"], [Target, "Metas e planejamento"]];

export default function Login() {
  const { signIn, signUp, resetPassword } = useAuth();
  const [mode, setMode] = useState<Mode>("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const go = (m: Mode) => { setMode(m); setMsg(null); };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const r = mode === "reset" ? await resetPassword(email) : mode === "in" ? await signIn(email, password) : await signUp(email, password);
    setBusy(false);
    if (r.error) setMsg({ text: r.error, ok: false });
    else if (r.info) setMsg({ text: r.info, ok: true });
  };
  const link = "text-[var(--accent)] hover:underline";

  return (
    <div className="relative isolate grid min-h-dvh overflow-hidden lg:grid-cols-2">
      <Aurora />
      <div className="hidden flex-col justify-center gap-10 px-16 lg:flex">
        <div className="flex items-center gap-3"><Logo size={44} /></div>
        <div>
          <h1 className="max-w-lg text-5xl font-semibold leading-[1.1] tracking-tight">Controle suas finanças em um só lugar.</h1>
          <p className="mt-5 max-w-md text-lg text-[var(--muted)]">Receitas, despesas, contas e orçamentos em tempo real, com a simplicidade que você precisa.</p>
        </div>
        <ul className="card max-w-sm divide-y divide-[var(--line)]">
          {FEATURES.map(([Icon, text]) => <li key={text} className="flex items-center gap-3 px-5 py-3.5 text-sm"><Icon size={18} className="text-[var(--accent)]" />{text}</li>)}
        </ul>
      </div>

      <div className="grid place-items-center p-4">
        <motion.form onSubmit={submit} initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.45, ease: EASE }} className="sheet w-full max-w-md space-y-4 rounded-[28px] p-7 sm:p-9">
          <div className="flex flex-col items-center gap-1 pb-1 text-center">
            <img src={logoMark} alt="" className="h-14 w-14 object-contain lg:hidden" />
            <h2 className="text-2xl font-semibold tracking-tight">{COPY[mode][0]}</h2>
            <p className="text-sm text-[var(--muted)]">{COPY[mode][1]}</p>
          </div>
          <label className="block space-y-1.5"><span className="text-sm">E-mail</span>
            <span className="relative block"><Mail size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" /><input className={`${FIELD} pl-10`} type="email" autoComplete="email" placeholder="exemplo@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required /></span>
          </label>
          {mode !== "reset" && (
            <label className="block space-y-1.5"><span className="text-sm">Senha</span>
              <PasswordField icon={<Lock size={16} />} autoComplete={mode === "in" ? "current-password" : "new-password"} placeholder="Mínimo 6 caracteres" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>
          )}
          {mode === "in" && <div className="text-right text-sm"><button type="button" onClick={() => go("reset")} className={link}>Esqueceu a senha?</button></div>}
          <AnimatePresence>
            {msg && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className={`text-sm ${msg.ok ? "text-[var(--pos)]" : "text-[var(--neg)]"}`}>{msg.text}</motion.p>}
          </AnimatePresence>
          <button disabled={busy} className="btn-glow flex w-full items-center justify-center gap-2 py-3">{busy ? "Aguarde..." : <>{COPY[mode][2]}<ArrowRight size={16} /></>}</button>
          <p className="text-center text-sm text-[var(--muted)]">
            {mode === "in" ? <>Não tem uma conta? <button type="button" onClick={() => go("up")} className={link}>Criar conta grátis</button></> : <>{mode === "up" ? "Já tem conta? " : ""}<button type="button" onClick={() => go("in")} className={link}>{mode === "up" ? "Entrar" : "Voltar ao login"}</button></>}
          </p>
        </motion.form>
      </div>
    </div>
  );
}
