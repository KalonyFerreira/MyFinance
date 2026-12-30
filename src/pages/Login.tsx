import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { EASE } from "../lib/constants";
import { OAUTH } from "../lib/config";
import { passwordIssues } from "../lib/password";
import { useAuth } from "../lib/auth-context";
import type { Provider } from "../lib/auth-context";
import { FIELD } from "../components/ui/styles";
import { PasswordField } from "../components/ui/PasswordField";
import { Strength } from "../components/ui/Strength";
import { Logo } from "../components/Logo";
import { LoginArt } from "../components/LoginArt";

const GoogleIcon = () => <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden><path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.27-2.09 3.58-5.17 3.58-8.8z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.09A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.29 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.29a12 12 0 0 0 0 10.76l4-3.09z"/><path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.79l3.43-3.43C17.94 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l4 3.09C6.23 6.86 8.88 4.75 12 4.75z"/></svg>;
const AppleIcon = () => <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden fill="currentColor"><path d="M16.37 1.43c0 1.14-.49 2.27-1.18 3.08-.74.9-1.99 1.57-2.99 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.57-2.27 1.21-2.98.8-.94 2.14-1.64 3.25-1.68.03.13.05.28.05.43zm4.56 15.71c-.03.07-.46 1.58-1.52 3.12-.94 1.34-1.94 2.71-3.43 2.71-1.52 0-1.9-.88-3.63-.88-1.7 0-2.3.91-3.67.91-1.38 0-2.33-1.26-3.43-2.8-1.29-1.82-2.32-4.63-2.32-7.28 0-4.28 2.8-6.55 5.55-6.55 1.45 0 2.68.95 3.6.95.87 0 2.22-1.01 3.9-1.01.61 0 2.89.06 4.37 2.19-.13.09-2.38 1.37-2.38 4.19 0 3.26 2.85 4.42 2.96 4.45z"/></svg>;

type Mode = "in" | "up" | "reset";
const COPY: Record<Mode, [string, string, string]> = {
  in: ["Entrar", "Acesse sua conta para ver seu saldo e seus próximos pagamentos.", "Entrar"],
  up: ["Criar conta", "Leva menos de um minuto.", "Criar conta"],
  reset: ["Recuperar acesso", "Informe seu e-mail. Se houver uma conta, enviaremos um link para criar uma nova senha.", "Enviar link"],
};
const SOCIAL: { id: Provider; label: string; icon: React.ReactNode }[] = [{ id: "google", label: "Google", icon: <GoogleIcon /> }, { id: "apple", label: "Apple", icon: <AppleIcon /> }];

export default function Login() {
  const { signIn, signUp, resetPassword, signInWithProvider } = useAuth();
  const [mode, setMode] = useState<Mode>("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [fails, setFails] = useState(0);
  const [wait, setWait] = useState(0); // segundos de espera após muitas falhas ou após pedir link de recuperação
  const social = SOCIAL.filter((s) => OAUTH.includes(s.id));

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const go = (m: Mode) => { setMode(m); setMsg(null); };
  const fail = (text: string) => setMsg({ text, ok: false });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (wait > 0) return;
    if (mode === "up") {
      const issues = passwordIssues(password);
      if (issues.length) return fail(`A senha precisa ter ${issues.join(", ")}.`);
      if (!agree) return fail("Aceite os Termos de Uso e a Política de Privacidade para criar a conta.");
    }
    setBusy(true); setMsg(null);
    const r = mode === "reset" ? await resetPassword(email) : mode === "in" ? await signIn(email, password) : await signUp(email, password);
    setBusy(false);
    if (r.error) {
      fail(r.error);
      if (mode === "in") { const n = fails + 1; setFails(n); if (n >= 5) { setFails(0); setWait(30); fail("Muitas tentativas. Aguarde 30 segundos."); } }
    } else if (r.info) { setMsg({ text: r.info, ok: true }); if (mode === "reset") setWait(60); }
  };
  const oauth = async (p: Provider) => { const r = await signInWithProvider(p); if (r.error) fail(r.error); };
  const link = "text-[var(--accent)] hover:underline";

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="hidden flex-col justify-between border-r border-[var(--line)] bg-[var(--surface)] p-12 lg:flex">
        <div className="flex items-center gap-3"><Logo size={36} /></div>
        <div>
          <LoginArt />
          <h1 className="mt-10 max-w-md text-4xl font-semibold leading-tight tracking-tight">Saiba quanto sobra antes de gastar.</h1>
          <p className="mt-4 max-w-md leading-relaxed text-[var(--muted)]">O MyFinance separa o dinheiro que você tem hoje do que ainda vai entrar e sair, inclusive as faturas do cartão.</p>
        </div>
        <p className="text-xs text-[var(--muted)]">Projeto independente de Kalony Ferreira.</p>
      </aside>

      <main className="flex items-center justify-center p-6 sm:p-10">
        <motion.form onSubmit={submit} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className="w-full max-w-sm space-y-5">
          <div className="flex items-center gap-3 lg:hidden"><Logo size={36} /></div>
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">{COPY[mode][0]}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">{COPY[mode][1]}</p>
          </div>

          {mode !== "reset" && social.length > 0 && (
            <>
              <div className={`grid gap-3 ${social.length > 1 ? "grid-cols-2" : ""}`}>
                {social.map((s) => <button key={s.id} type="button" onClick={() => oauth(s.id)} className="flex items-center justify-center gap-2.5 rounded-xl border border-[var(--line)] bg-white/5 py-2.5 text-sm font-medium transition hover:bg-white/10 active:scale-95">{s.icon}{s.label}</button>)}
              </div>
              <div className="flex items-center gap-3 text-xs text-[var(--muted)]"><span className="h-px flex-1 bg-[var(--line)]" />ou com e-mail<span className="h-px flex-1 bg-[var(--line)]" /></div>
            </>
          )}

          <label className="block space-y-1.5"><span className="text-sm">E-mail</span>
            <input className={FIELD} type="email" autoComplete="email" placeholder="voce@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          {mode !== "reset" && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm"><label htmlFor="pw">Senha</label>{mode === "in" && <button type="button" onClick={() => go("reset")} className={`text-xs ${link}`}>Esqueci a senha</button>}</div>
              <PasswordField id="pw" autoComplete={mode === "in" ? "current-password" : "new-password"} placeholder={mode === "up" ? "Mínimo de 8 caracteres, com letra e número" : "Sua senha"} value={password} onChange={(e) => setPassword(e.target.value)} required />
              {mode === "up" && <Strength value={password} />}
            </div>
          )}
          {mode === "up" && (
            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--muted)]">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]" />
              <span>Li e aceito os <Link to="/termos" target="_blank" className={link}>Termos de Uso</Link> e a <Link to="/privacidade" target="_blank" className={link}>Política de Privacidade</Link>.</span>
            </label>
          )}

          <AnimatePresence>
            {msg && <motion.p role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className={`text-sm leading-relaxed ${msg.ok ? "text-[var(--pos)]" : "text-[var(--neg)]"}`}>{msg.text}</motion.p>}
          </AnimatePresence>
          <button disabled={busy || wait > 0} className="btn-glow flex w-full items-center justify-center gap-2 py-3 text-sm">{busy ? "Aguarde..." : wait > 0 ? `Aguarde ${wait}s` : <>{COPY[mode][2]}<ArrowRight size={16} /></>}</button>

          <p className="text-center text-sm text-[var(--muted)]">
            {mode === "in" ? <>Ainda não tem conta? <button type="button" onClick={() => go("up")} className={link}>Criar conta</button></> : <>{mode === "up" ? "Já tem conta? " : ""}<button type="button" onClick={() => go("in")} className={link}>{mode === "up" ? "Entrar" : "Voltar ao login"}</button></>}
          </p>
          {mode !== "up" && social.length > 0 && <p className="text-center text-xs text-[var(--muted)]">Ao continuar com Google ou Apple, você aceita os <Link to="/termos" target="_blank" className={link}>Termos</Link> e a <Link to="/privacidade" target="_blank" className={link}>Política de Privacidade</Link>.</p>}
          <p className="text-center text-xs text-[var(--muted)]"><Link to="/termos" className="hover:underline">Termos de Uso</Link> · <Link to="/privacidade" className="hover:underline">Privacidade</Link></p>
        </motion.form>
      </main>
    </div>
  );
}
