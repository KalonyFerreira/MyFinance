import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE } from "../lib/constants";
import { useAuth } from "../lib/auth-context";
import { FIELD } from "../components/ui/styles";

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
    <div className="grid min-h-dvh place-items-center p-4">
      <motion.form onSubmit={submit} initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.45, ease: EASE }} className="glass w-full max-w-sm space-y-4 rounded-3xl p-7">
        <h1 className="text-lg font-semibold">Criar nova senha</h1>
        <input className={FIELD} type="password" autoComplete="new-password" placeholder="Nova senha (mínimo 6 caracteres)" value={pw} onChange={(e) => setPw(e.target.value)} required />
        <input className={FIELD} type="password" autoComplete="new-password" placeholder="Repita a nova senha" value={pw2} onChange={(e) => setPw2(e.target.value)} required />
        <AnimatePresence>{err && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="text-sm text-[var(--neg)]">{err}</motion.p>}</AnimatePresence>
        <button disabled={busy} className="w-full rounded-xl bg-[var(--accent)] py-2.5 font-semibold text-[#0b1020] transition active:scale-95 disabled:opacity-60">{busy ? "Aguarde..." : "Salvar nova senha"}</button>
      </motion.form>
    </div>
  );
}
