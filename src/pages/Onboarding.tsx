import { useState } from "react";
import logoMark from "../assets/logo-mark.png";
import { AnimatePresence, motion } from "framer-motion";
import { EASE, GOALS } from "../lib/constants";
import { useAuth } from "../lib/auth-context";
import { supabase } from "../lib/supabase";
import { FIELD } from "../components/ui/styles";
import { DateField } from "../components/ui/DateField";
import { Select } from "../components/ui/Select";

const maskPhone = (s: string) => {
  const d = s.replace(/\D/g, "").slice(0, 11);
  return d.length > 7 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
};
const L = ({ t, children }: { t: string; children: React.ReactNode }) => <label className="block space-y-1.5"><span className="text-xs text-[var(--muted)]">{t}</span>{children}</label>;

export default function Onboarding() {
  const { user } = useAuth();
  const m = (user?.user_metadata ?? {}) as Record<string, string | undefined>;
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ name: m.full_name ?? "", birth: m.birth ?? "", phone: m.phone ?? "", job: m.job ?? "", city: m.city ?? "", uf: m.uf ?? "", goal: m.goal ?? "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const next = () => {
    const today = new Date().toLocaleDateString("sv-SE");
    if (f.name.trim().split(/\s+/).filter(Boolean).length < 2) return setErr("Informe seu nome e sobrenome.");
    if (!f.birth || f.birth > today || f.birth < "1900-01-01") return setErr("Informe uma data de nascimento válida (dd/mm/aaaa).");
    if (f.phone.replace(/\D/g, "").length < 10) return setErr("Informe um celular com DDD.");
    setErr(""); setStep(1);
  };
  const finish = async () => {
    setBusy(true); setErr("");
    const { error } = await supabase.auth.updateUser({ data: { full_name: f.name.trim(), birth: f.birth, phone: f.phone, job: f.job.trim(), city: f.city.trim(), uf: f.uf, goal: f.goal, onboarded: true } });
    setBusy(false);
    if (error) setErr("Não foi possível salvar. Tente de novo.");
  };

  return (
    <div className="grid min-h-dvh place-items-center p-4">
      <motion.div initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.45, ease: EASE }} className="sheet w-full max-w-md space-y-5 rounded-3xl p-7">
        <div className="flex items-center gap-3">
          <img src={logoMark} alt="" className="h-12 w-12 object-contain" />
          <div><h1 className="text-lg font-semibold">Bem-vindo ao MyFinance</h1><p className="text-xs text-[var(--muted)]">Vamos completar seu cadastro · passo {step + 1} de 2</p></div>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full bg-[var(--accent)]" animate={{ width: step === 0 ? "50%" : "100%" }} transition={{ duration: 0.4, ease: EASE }} /></div>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25, ease: EASE }} className="space-y-3">
            {step === 0 ? (
              <>
                <L t="Nome completo *"><input className={FIELD} autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></L>
                <L t="Data de nascimento *"><DateField label="Nascimento" value={f.birth} onChange={(v) => setF({ ...f, birth: v })} /></L>
                <L t="Celular com DDD *"><input className={FIELD} inputMode="tel" autoComplete="tel" placeholder="(11) 91234-5678" value={f.phone} onChange={(e) => setF({ ...f, phone: maskPhone(e.target.value) })} /></L>
                <p className="text-xs text-[var(--muted)]">Campos com * são obrigatórios. Seus dados ficam só na sua conta e você pode apagá-los em Configurações.</p>
              </>
            ) : (
              <>
                <L t="Profissão (opcional)"><input className={FIELD} autoComplete="organization-title" value={f.job} onChange={(e) => setF({ ...f, job: e.target.value })} /></L>
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2"><L t="Cidade (opcional)"><input className={FIELD} autoComplete="address-level2" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></L></div>
                  <L t="UF"><input className={`${FIELD} uppercase`} maxLength={2} value={f.uf} onChange={(e) => setF({ ...f, uf: e.target.value.replace(/[^a-zA-Z]/g, "").toUpperCase() })} /></L>
                </div>
                <L t="Objetivo principal (opcional)"><Select value={f.goal || "Escolha uma opção"} options={GOALS} onChange={(g) => setF({ ...f, goal: g })} /></L>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {err && <p className="text-sm text-[var(--neg)]">{err}</p>}
        <div className="flex gap-3">
          {step === 1 && <button onClick={() => setStep(0)} className="rounded-xl bg-white/10 px-5 py-2.5 text-sm font-medium transition hover:bg-white/15 active:scale-95">Voltar</button>}
          <button disabled={busy} onClick={step === 0 ? next : finish} className="flex-1 rounded-xl bg-[var(--accent)] py-2.5 font-semibold text-[#0b1020] transition hover:brightness-110 active:scale-95 disabled:opacity-60">{step === 0 ? "Continuar" : busy ? "Salvando..." : "Concluir e entrar"}</button>
        </div>
      </motion.div>
    </div>
  );
}
