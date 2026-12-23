/** Escolha rápida por toque (opcional): tocar de novo desmarca */
export function Choice({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-2">
      <p className="text-xs text-[var(--muted)]">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button type="button" key={o} onClick={() => onChange(value === o ? "" : o)} aria-pressed={value === o}
            className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm transition active:scale-95 ${value === o ? "border-[var(--accent)]/60 bg-[var(--accent)]/15 text-[var(--text)]" : "border-[var(--line)] bg-white/5 text-[var(--muted)] hover:text-[var(--text)]"}`}>{o}</button>
        ))}
      </div>
    </div>
  );
}
