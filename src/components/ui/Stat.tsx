export function Stat({ label, value, tone = "" }: { label: string; value: string; tone?: string }) {
  return (
    <div className="card px-4 py-3">
      <p className="text-xs text-[var(--muted)]">{label}</p>
      <p className={`mt-0.5 whitespace-nowrap text-lg font-semibold tabular-nums ${tone}`}>{value}</p>
    </div>
  );
}
