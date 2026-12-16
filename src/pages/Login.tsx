import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE } from "../lib/constants";
import { useAuth } from "../lib/auth-context";
import { FIELD } from "../components/ui/styles";
import { PasswordField } from "../components/ui/PasswordField";
import { Pills } from "../components/ui/Pills";

export default function Login() {
  const { signIn, signUp, resetPassword } = useAuth();
  const [reset, setReset] = useState(false);
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const r = reset ? await resetPassword(email) : mode === "in" ? await signIn(email, password) : await signUp(email, password);
    setBusy(false);
    if (r.error) setMsg({ text: r.error, ok: false });
    else if (r.info) setMsg({ text: r.info, ok: true });
  };
  return (
    <div className="grid min-h-dvh place-items-center p-4">
      <motion.form onSubmit={submit} initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.45, ease: EASE }} className="glass w-full max-w-sm space-y-4 rounded-3xl p-7">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#7aa7ff] to-[#5fd0e0] font-bold text-[#0b1020]">M</div>
          <div><h1 className="text-lg font-semibold">MyFinance</h1><p className="text-xs text-[var(--muted)]">Suas finanças, em qualquer tela.</p></div>
        </div>
        {reset ? <p className="text-sm text-[var(--muted)]">Informe seu e-mail e enviaremos um link para você criar uma nova senha.</p> : <Pills items={[["in", "Entrar"], ["up", "Criar conta"]]} value={mode} onChange={setMode} id="auth" />}
        <input className={FIELD} type="email" autoComplete="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
        {!reset && <PasswordField autoComplete={mode === "in" ? "current-password" : "new-password"} placeholder="Senha (mínimo 6 caracteres)" value={password} onChange={(e) => setPassword(e.target.value)} required />}
        <AnimatePresence>
          {msg && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className={`text-sm ${msg.ok ? "text-[var(--pos)]" : "text-[var(--neg)]"}`}>{msg.text}</motion.p>}
        </AnimatePresence>
        <button disabled={busy} className="w-full rounded-xl bg-[var(--accent)] py-2.5 font-semibold text-[#0b1020] transition hover:brightness-110 active:scale-95 disabled:opacity-60">{busy ? "Aguarde..." : reset ? "Enviar link de recuperação" : mode === "in" ? "Entrar" : "Criar conta"}</button>
        {(reset || mode === "in") && (
          <button type="button" onClick={() => { setReset(!reset); setMsg(null); }} className="w-full text-center text-sm text-[var(--accent)] hover:underline">{reset ? "Voltar ao login" : "Esqueci a senha"}</button>
        )}
      </motion.form>
    </div>
  );
}
