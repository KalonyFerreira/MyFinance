import { useState } from "react";
import { Aurora } from "../components/ui/Aurora";
import { AnimatePresence, motion } from "framer-motion";
import { EASE } from "../lib/constants";
import { Logo } from "../components/Logo";
import { useAuth } from "../lib/auth-context";
import { PasswordField } from "../components/ui/PasswordField";

export default function NewPassword() {
  const { updatePassword } = useAuth();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 6) return setErr("A senha precisa ter pelo menos 6 caracteres.");
    if (pw !== pw2) return setErr("As senhas não conferem.");
    setBusy(true); setErr("");
    const r = await updatePassword(pw);
    setBusy(false);
    if (r.error) setErr(r.error);
  };
  return (
    <div className="relative isolate grid min-h-dvh place-items-center overflow-hidden p-4">
      <Aurora />
      <motion.form onSubmit={submit} initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.45, ease: EASE }} className="sheet w-full max-w-sm space-y-4 rounded-3xl p-7">
        <div className="flex items-center gap-3"><Logo size={40} /></div>
        <h1 className="text-lg font-semibold">Criar nova senha</h1>
        <PasswordField autoComplete="new-password" placeholder="Nova senha (mínimo 6 caracteres)" value={pw} onChange={(e) => setPw(e.target.value)} required />
        <PasswordField autoComplete="new-password" placeholder="Repita a nova senha" value={pw2} onChange={(e) => setPw2(e.target.value)} required />
        <AnimatePresence>{err && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="text-sm text-[var(--neg)]">{err}</motion.p>}</AnimatePresence>
        <button disabled={busy} className="w-full rounded-xl bg-[var(--accent)] py-2.5 font-semibold text-[#0b1020] transition active:scale-95 disabled:opacity-60">{busy ? "Aguarde..." : "Salvar nova senha"}</button>
      </motion.form>
    </div>
  );
}
