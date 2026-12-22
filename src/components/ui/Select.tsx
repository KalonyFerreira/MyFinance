import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CATS, EASE } from "../../lib/constants";
import { FIELD } from "./styles";

export function Select({ value, options, onChange }: { value: string; options: string[]; onChange: (v: string) => void }) {
  const [o, setO] = useState(false);
  const dot = (c: string) => (CATS[c] ? <i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: CATS[c] }} /> : null);
  return (
    <div className="relative">
      <button type="button" onClick={() => setO(!o)} className={`${FIELD} flex items-center justify-between`}>
        <span className="flex items-center gap-2">{dot(value)}{value}</span>
        <motion.span animate={{ rotate: o ? 180 : 0 }} className="text-[var(--muted)]">⌄</motion.span>
      </button>
      <AnimatePresence>
        {o && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setO(false)} />
            <motion.ul initial={{ opacity: 0, scale: 0.95, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -6 }}
              transition={{ duration: 0.2, ease: EASE }} style={{ originY: 0, background: "var(--surface-2)" }}
              className="absolute z-20 mt-2 w-full rounded-2xl border border-white/10 p-1.5 shadow-2xl">
              {options.map((c) => (
                <li key={c}>
                  <button type="button" onClick={() => { onChange(c); setO(false); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-white/10">{dot(c)}{c}</button>
                </li>
              ))}
            </motion.ul>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
