import { passwordIssues, passwordScore } from "../../lib/password";

export function Strength({ value }: { value: string }) {
  if (!value) return null;
  const s = passwordScore(value), issues = passwordIssues(value);
  return (
    <div className="space-y-1.5">
      <div className="flex gap-1">{[1, 2, 3].map((i) => <i key={i} className={`h-1 flex-1 rounded-full transition-colors ${s >= i ? (s === 1 ? "bg-[var(--warn)]" : "bg-[var(--pos)]") : "bg-white/10"}`} />)}</div>
      <p className="text-xs text-[var(--muted)]">{issues.length ? `Falta: ${issues.join(", ")}.` : s === 3 ? "Senha forte." : "Boa senha. Com 12 caracteres ou mais e um símbolo, fica forte."}</p>
    </div>
  );
}
