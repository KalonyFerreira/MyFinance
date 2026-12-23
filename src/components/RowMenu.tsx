import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

export function RowMenu({ label, onEdit, onDelete }: { label: string; onEdit: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const item = "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm hover:bg-white/10";
  return (
    <div className="relative shrink-0">
      <button onClick={() => setOpen(!open)} aria-label={`Mais ações: ${label}`} aria-expanded={open} className="grid h-8 w-8 place-items-center rounded-full text-[var(--muted)] hover:bg-white/10 hover:text-[var(--text)]"><MoreHorizontal size={18} /></button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-[35]" onClick={() => setOpen(false)} />
            <motion.ul initial={{ opacity: 0, scale: 0.95, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -4 }} transition={{ duration: 0.15 }} style={{ originY: 0, originX: 1 }} className="sheet absolute right-0 z-40 mt-1 w-36 rounded-xl p-1">
              <li><button onClick={() => { setOpen(false); onEdit(); }} className={item}><Pencil size={14} />Editar</button></li>
              <li><button onClick={() => { setOpen(false); onDelete(); }} className={`${item} text-[var(--neg)]`}><Trash2 size={14} />Excluir</button></li>
            </motion.ul>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
