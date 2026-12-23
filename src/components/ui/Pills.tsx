import { motion } from "framer-motion";
import { EASE } from "../../lib/constants";

export function Pills<T extends string>({ items, value, onChange, id }: { items: [T, string][]; value: T; onChange: (v: T) => void; id: string }) {
  return (
    <div className="inline-flex w-max rounded-full bg-white/5 p-1">
      {items.map(([k, l]) => (
        <button type="button" key={k} onClick={() => onChange(k)} className="relative shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm sm:px-4">
          {value === k && <motion.span layoutId={id} className="absolute inset-0 rounded-full bg-white/15" transition={{ duration: 0.35, ease: EASE }} />}
          <span className={`relative transition-colors ${value === k ? "" : "text-[var(--muted)]"}`}>{l}</span>
        </button>
      ))}
    </div>
  );
}
