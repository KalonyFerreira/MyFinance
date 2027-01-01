import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE } from "../lib/constants";
import { Logo } from "../components/Logo";
import { useAuth } from "../lib/auth-context";
import { PasswordField } from "../components/ui/PasswordField";
import { Strength } from "../components/ui/Strength";
import { passwordIssues } from "../lib/password";

export default function NewPassword() {
  const { updatePassword } = useAuth();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const issues = passwordIssues(pw);
    if (issues.length) return setErr(`A senha precisa ter ${issues.join(", ")}.`);
    if (pw !== pw2) return setErr("As senhas não conferem.");
    setBusy(true); setErr("");
    const r = await updatePassword(pw);
    setBusy(false);
    if (r.error) setErr(r.error);
  };
  return (
    <div className="auth-bg grid min-h-dvh place-items-center p-4">
      <motion.form onSubmit={submit} initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.45, ease: EASE }} className="sheet w-full max-w-sm space-y-4 rounded-3xl p-7">
        <div className="flex items-center gap-3"><Logo size={40} /></div>
        <h1 className="text-lg font-semibold">Criar nova senha</h1>
        <PasswordField autoComplete="new-password" placeholder="Nova senha" value={pw} onChange={(e) => setPw(e.target.value)} required />
        <Strength value={pw} />
        <PasswordField autoComplete="new-password" placeholder="Repita a nova senha" value={pw2} onChange={(e) => setPw2(e.target.value)} required />
        <p className="text-xs leading-relaxed text-[var(--muted)]">Por segurança, ao salvar a nova senha os outros aparelhos conectados à sua conta são desconectados.</p>
        <AnimatePresence>{err && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="text-sm text-[var(--neg)]">{err}</motion.p>}</AnimatePresence>
        <button disabled={busy} className="w-full rounded-xl bg-[var(--accent)] py-2.5 font-semibold text-[var(--accent-ink)] transition active:scale-95 disabled:opacity-60">{busy ? "Aguarde..." : "Salvar nova senha"}</button>
      </motion.form>
    </div>
  );
}
