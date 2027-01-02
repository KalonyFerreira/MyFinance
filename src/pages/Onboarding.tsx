import { useState } from "react";
import logoMark from "../assets/logo-mark.png";
import { AnimatePresence, motion } from "framer-motion";
import { EASE, ROUTINES, SPENDS } from "../lib/constants";
import { OBJECTIVES, objectivesPatch, readObjectives } from "../lib/objectives";
import { useAuth } from "../lib/auth-context";
import { supabase } from "../lib/supabase";
import { FIELD } from "../components/ui/styles";
import { DateField } from "../components/ui/DateField";
import { Choice, MultiChoice } from "../components/ui/Choice";
import { InstallApp } from "../components/InstallApp";
import { shouldOfferInstall, useInstall } from "../lib/install";
import { LEGAL_VERSION } from "../lib/legal";

const maskPhone = (s: string) => {
  const d = s.replace(/\D/g, "").slice(0, 11);
  return d.length > 7 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
};
const L = ({ t, children }: { t: string; children: React.ReactNode }) => <label className="block space-y-1.5"><span className="text-xs text-[var(--muted)]">{t}</span>{children}</label>;

export default function Onboarding({ onOffer }: { onOffer: (open: boolean) => void }) {
  const { user } = useAuth();
  const m = (user?.user_metadata ?? {}) as Record<string, string | undefined>;
  const [step, setStep] = useState(0);
  const [offer] = useState(shouldOfferInstall);
  const { installed } = useInstall();
  const steps = offer ? 3 : 2;
  const [f, setF] = useState({ name: m.full_name ?? "", birth: m.birth ?? "", phone: m.phone ?? "", objectives: readObjectives(user?.user_metadata), routine: m.routine ?? "", spend: m.spend ?? "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [agree, setAgree] = useState(false);
  const hasConsent = Boolean(user?.user_metadata?.consent);

  const next = () => {
    const today = new Date().toLocaleDateString("sv-SE");
    if (f.name.trim().split(/\s+/).filter(Boolean).length < 2) return setErr("Informe seu nome e sobrenome.");
    if (!f.birth || f.birth > today || f.birth < "1900-01-01") return setErr("Informe uma data de nascimento válida (dd/mm/aaaa).");
    const adult = `${Number(today.slice(0, 4)) - 18}${today.slice(4)}`;
    if (f.birth > adult) return setErr("O MyFinance é destinado a maiores de 18 anos.");
    if (f.phone && f.phone.replace(/\D/g, "").length < 10) return setErr("Informe o celular com DDD ou deixe em branco.");
    if (!hasConsent && !agree) return setErr("Aceite os Termos de Uso e a Política de Privacidade para continuar.");
    setErr(""); setStep(1);
  };
  const finish = async () => {
    setBusy(true); setErr("");
    onOffer(offer); // antes de salvar: o cadastro concluído já abriria o sistema
    const { error } = await supabase.auth.updateUser({ data: { full_name: f.name.trim(), birth: f.birth, phone: f.phone, ...objectivesPatch(f.objectives), routine: f.routine, spend: f.spend, onboarded: true, ...(hasConsent ? {} : { consent: { version: LEGAL_VERSION, at: new Date().toISOString() } }) } });
    setBusy(false);
    if (error) { onOffer(false); setErr("Não foi possível salvar. Tente de novo."); } else if (offer) setStep(2);
  };

  return (
    <div className="auth-bg grid min-h-dvh place-items-center p-4">
      <motion.div initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.45, ease: EASE }} className="sheet w-full max-w-md space-y-5 rounded-3xl p-7">
        <div className="flex items-center gap-3">
          <img src={logoMark} alt="" className="h-12 w-12 object-contain" />
          <div><h1 className="text-lg font-semibold">Bem-vindo ao MyFinance</h1><p className="text-xs text-[var(--muted)]">{step === 2 ? "Cadastro concluído" : "Vamos completar seu cadastro"} · passo {step + 1} de {steps}</p></div>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full bg-[var(--accent)]" animate={{ width: `${((step + 1) / steps) * 100}%` }} transition={{ duration: 0.4, ease: EASE }} /></div>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25, ease: EASE }} className="space-y-3">
            {step === 0 ? (
              <>
                <L t="Nome completo *"><input className={FIELD} autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></L>
                <L t="Data de nascimento *"><DateField label="Nascimento" value={f.birth} onChange={(v) => setF({ ...f, birth: v })} /></L>
                <L t="Celular com DDD (opcional)"><input className={FIELD} inputMode="tel" autoComplete="tel" placeholder="(11) 91234-5678" value={f.phone} onChange={(e) => setF({ ...f, phone: maskPhone(e.target.value) })} /></L>
                <p className="text-xs leading-relaxed text-[var(--muted)]">Usamos a data de nascimento só para confirmar a maioridade. Seus dados ficam na sua conta e você pode exportá-los ou excluí-los em Configurações.</p>
                {!hasConsent && (
                  <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--muted)]">
                    <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]" />
                    <span>Li e aceito os <a href="/termos" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">Termos de Uso</a> e a <a href="/privacidade" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">Política de Privacidade</a>.</span>
                  </label>
                )}
              </>
            ) : step === 1 ? (
              <>
                <MultiChoice label="Objetivos financeiros" options={OBJECTIVES} value={f.objectives} onChange={(objectives) => setF({ ...f, objectives })} />
                <Choice label="Rotina de acompanhamento" options={ROUTINES} value={f.routine} onChange={(v) => setF({ ...f, routine: v })} />
                <Choice label="Meio principal de gastos" options={SPENDS} value={f.spend} onChange={(v) => setF({ ...f, spend: v })} />
                <p className="text-xs text-[var(--muted)]">Tudo opcional. Usamos suas respostas só para destacar o que importa para você.</p>
              </>
            ) : (
              <div className="space-y-4">
                <div><h2 className="font-semibold">Instale o MyFinance no celular</h2><p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">Ele abre em tela cheia, direto pelo ícone, sem a barra do navegador.</p></div>
                <InstallApp />
                <p className="text-xs text-[var(--muted)]">Se preferir, faça isso depois em Configurações.</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {err && <p className="text-sm text-[var(--neg)]">{err}</p>}
        <div className="flex gap-3">
          {step === 1 && <button onClick={() => setStep(0)} className="rounded-xl bg-white/10 px-5 py-2.5 text-sm font-medium transition hover:bg-white/15 active:scale-95">Voltar</button>}
          <button disabled={busy} onClick={step === 0 ? next : step === 1 ? finish : () => onOffer(false)} className={`flex-1 rounded-xl py-2.5 transition active:scale-95 disabled:opacity-60 ${step === 2 && !installed ? "bg-white/10 text-sm font-medium hover:bg-white/15" : "bg-[var(--accent)] font-semibold text-[var(--accent-ink)] hover:brightness-110"}`}>{step === 0 ? "Continuar" : busy ? "Salvando..." : step === 2 ? (installed ? "Entrar" : "Continuar no navegador") : offer ? "Concluir cadastro" : "Concluir e entrar"}</button>
        </div>
      </motion.div>
    </div>
  );
}
