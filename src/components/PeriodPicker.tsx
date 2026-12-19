import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, ChevronDown } from "lucide-react";
import { EASE, MONTH_NAMES, YEARS } from "../lib/constants";
import { Pills } from "./ui/Pills";

export function PeriodPicker({ value, onChange }: { value: string; onChange: (m: string) => void }) {
  const [open, setOpen] = useState(false);
  const [y, m] = value.split("-").map(Number);
  const [vy, setVy] = useState(String(y));
  const [sem, setSem] = useState(m <= 6 ? "0" : "1");
  useEffect(() => { if (open) { setVy(String(y)); setSem(m <= 6 ? "0" : "1"); } }, [open, y, m]);
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} aria-label="Escolher período" className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-white/5 px-4 py-2 text-sm font-medium transition hover:bg-white/10">
        <CalendarDays size={16} className="text-[var(--muted)]" />{MONTH_NAMES[m - 1]} {y}<ChevronDown size={14} className="text-[var(--muted)]" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.96, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: -6 }} transition={{ duration: 0.2, ease: EASE }} style={{ originY: 0 }} className="sheet absolute left-0 z-40 mt-2 w-72 space-y-3 rounded-2xl p-4 lg:left-auto lg:right-0">
              <Pills items={YEARS.map((n): [string, string] => [String(n), String(n)])} value={vy} onChange={setVy} id="py" />
              <Pills items={[["0", "1º semestre"], ["1", "2º semestre"]]} value={sem} onChange={setSem} id="ps" />
              <div className="grid grid-cols-3 gap-2">
                {Array.from({ length: 6 }, (_, i) => Number(sem) * 6 + i + 1).map((n) => {
                  const key = `${vy}-${String(n).padStart(2, "0")}`;
                  return <button key={key} onClick={() => { onChange(key); setOpen(false); }} className={`rounded-xl py-2 text-sm transition ${key === value ? "bg-[var(--accent)] font-semibold text-[#0b1020]" : "bg-white/5 hover:bg-white/10"}`}>{MONTH_NAMES[n - 1]}</button>;
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
