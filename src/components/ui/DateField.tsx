import { useEffect, useRef, useState } from "react";
import { CalendarDays } from "lucide-react";
import { FIELD } from "./styles";

const toBr = (iso: string) => (iso ? iso.split("-").reverse().join("/") : "");
const mask = (s: string) => {
  const d = s.replace(/\D/g, "").slice(0, 8);
  return d.length > 4 ? `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}` : d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

/** Campo de data em dd/mm/aaaa. O valor que sai é sempre ISO (aaaa-mm-dd) ou "" se incompleto/inválido. */
export function DateField({ value, onChange, label }: { value: string; onChange: (iso: string) => void; label: string }) {
  const [text, setText] = useState(toBr(value));
  const last = useRef(value);
  const picker = useRef<HTMLInputElement>(null);
  useEffect(() => { if (value !== last.current) { last.current = value; setText(toBr(value)); } }, [value]);

  const emit = (iso: string) => { last.current = iso; onChange(iso); };
  const change = (s: string) => {
    const m = mask(s);
    setText(m);
    if (m.length < 10) return emit("");
    const [dd, mm, yy] = m.split("/").map(Number);
    const d = new Date(yy, mm - 1, dd);
    const ok = d.getFullYear() === yy && d.getMonth() === mm - 1 && d.getDate() === dd;
    emit(ok ? `${yy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}` : "");
  };
  return (
    <div className="relative">
      <input className={`${FIELD} pr-10`} inputMode="numeric" placeholder={`${label} (dd/mm/aaaa)`} aria-label={label} value={text} onChange={(e) => change(e.target.value)} />
      <button type="button" aria-label={`Abrir calendário: ${label}`} onClick={() => picker.current?.showPicker?.()} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--muted)] hover:bg-white/10 hover:text-white"><CalendarDays size={16} /></button>
      <input ref={picker} type="date" tabIndex={-1} aria-hidden value={value} onChange={(e) => { if (e.target.value) { setText(toBr(e.target.value)); emit(e.target.value); } }} className="pointer-events-none absolute right-2 top-0 h-full w-0 opacity-0" />
    </div>
  );
}
