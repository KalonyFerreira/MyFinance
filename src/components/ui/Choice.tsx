import { Check } from "lucide-react";

function Chips({ label, hint, options, isOn, onPick, multiple = false }: { label: string; hint?: string; options: string[]; isOn: (o: string) => boolean; onPick: (o: string) => void; multiple?: boolean }) {
  return (
    <div role="group" aria-label={label} className="space-y-2">
      <p className="text-xs text-[var(--muted)]">{label}{hint && <span className="opacity-80"> · {hint}</span>}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button type="button" key={o} onClick={() => onPick(o)} aria-pressed={isOn(o)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-left text-sm transition active:scale-95 ${isOn(o) ? "border-[var(--accent)]/60 bg-[var(--accent)]/15 text-[var(--text)]" : "border-[var(--line)] bg-white/5 text-[var(--muted)] hover:text-[var(--text)]"}`}>
            {multiple && isOn(o) && <Check size={14} className="shrink-0 text-[var(--accent)]" aria-hidden />}{o}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Escolha rápida por toque (opcional): tocar de novo desmarca */
export function Choice({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return <Chips label={label} options={options} isOn={(o) => value === o} onPick={(o) => onChange(value === o ? "" : o)} />;
}

/** Igual, mas com quantas opções a pessoa quiser */
export function MultiChoice({ label, options, value, onChange }: { label: string; options: string[]; value: string[]; onChange: (v: string[]) => void }) {
  return <Chips multiple label={label} hint="escolha quantos quiser" options={options} isOn={(o) => value.includes(o)} onPick={(o) => onChange(value.includes(o) ? value.filter((v) => v !== o) : [...value, o])} />;
}
