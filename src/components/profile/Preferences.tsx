import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pencil } from "lucide-react";
import { useAuth } from "../../lib/auth-context";
import { supabase } from "../../lib/supabase";
import { ROUTINES, SPENDS } from "../../lib/constants";
import { OBJECTIVES, objectivesPatch, readObjectives } from "../../lib/objectives";
import { Choice, MultiChoice } from "../ui/Choice";

type Draft = { objectives: string[]; routine: string; spend: string };

/** Preferências em resumo; as opções só aparecem ao editar */
export function Preferences() {
  const { user } = useAuth();
  const meta = (user?.user_metadata ?? {}) as { objectives?: unknown; goal?: unknown; routine?: string; spend?: string };
  const saved: Draft = { objectives: readObjectives(meta), routine: meta.routine ?? "", spend: meta.spend ?? "" };
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setBusy(true); setMsg(null);
    const { error } = await supabase.auth.updateUser({ data: { ...objectivesPatch(draft.objectives), routine: draft.routine, spend: draft.spend } });
    setBusy(false);
    if (error) return setMsg({ ok: false, text: "Não foi possível salvar. Tente de novo." });
    setDraft(null);
    setMsg({ ok: true, text: "Preferências salvas." });
  };
  const secondary = "rounded-full bg-white/10 px-5 py-2 text-sm font-medium transition hover:bg-white/15 active:scale-95";

  return (
    <div className="card space-y-3 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-[var(--muted)]">Preferências</p>
        {!draft && <button type="button" onClick={() => { setMsg(null); setDraft(saved); }} className={`${secondary} inline-flex items-center gap-1.5`}><Pencil size={14} />Editar</button>}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {draft ? (
          <motion.form key="edit" onSubmit={save} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="space-y-4">
            <MultiChoice label="Objetivos financeiros" options={OBJECTIVES} value={draft.objectives} onChange={(objectives) => setDraft({ ...draft, objectives })} />
            <Choice label="Rotina de acompanhamento" options={ROUTINES} value={draft.routine} onChange={(routine) => setDraft({ ...draft, routine })} />
            <Choice label="Meio principal de gastos" options={SPENDS} value={draft.spend} onChange={(spend) => setDraft({ ...draft, spend })} />
            <div className="flex flex-wrap gap-3">
              <button disabled={busy} className="btn-glow px-6 py-2 text-sm">{busy ? "Salvando..." : "Salvar preferências"}</button>
              <button type="button" onClick={() => { setDraft(null); setMsg(null); }} className={secondary}>Cancelar</button>
            </div>
          </motion.form>
        ) : (
          <motion.dl key="view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="text-xs text-[var(--muted)]">Objetivos financeiros</dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {saved.objectives.length
                  ? saved.objectives.map((o) => <span key={o} className="rounded-full bg-[var(--accent)]/15 px-3 py-1 text-xs font-medium">{o}</span>)
                  : <span className="text-[var(--muted)]">Nenhum selecionado</span>}
              </dd>
            </div>
            <div><dt className="text-xs text-[var(--muted)]">Rotina de acompanhamento</dt><dd className="mt-0.5">{saved.routine || "Não informada"}</dd></div>
            <div><dt className="text-xs text-[var(--muted)]">Meio principal de gastos</dt><dd className="mt-0.5">{saved.spend || "Não informado"}</dd></div>
          </motion.dl>
        )}
      </AnimatePresence>
      {msg && <p role="status" className={`text-sm ${msg.ok ? "text-[var(--pos)]" : "text-[var(--neg)]"}`}>{msg.text}</p>}
    </div>
  );
}
