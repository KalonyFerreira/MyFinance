import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, X } from "lucide-react";
import { useAuth } from "../../lib/auth-context";
import { NAV } from "./nav";
import { NavItem } from "./NavItem";
import { EASE } from "../../lib/constants";

export function Drawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { signOut } = useAuth();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-40 lg:hidden" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 1 }} transition={{ duration: 0.35 }}>
          <motion.div className="absolute inset-0 bg-black/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ duration: 0.35, ease: EASE }}
            drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: 0.5, right: 0 }}
            onDragEnd={(_, i) => { if (i.offset.x < -80 || i.velocity.x < -500) onClose(); }}
            style={{ background: "rgba(23,27,39,.9)" }}
            className="glass absolute inset-y-0 left-0 flex w-[min(20rem,85vw)] flex-col rounded-r-3xl p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="mb-4 flex items-center justify-between px-2">
              <span className="flex items-center gap-3 text-lg font-semibold">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#7aa7ff] to-[#5fd0e0] font-bold text-[#0b1020]">M</span>MyFinance
              </span>
              <button onClick={onClose} aria-label="Fechar menu" className="rounded-lg p-2 text-[var(--muted)] hover:bg-white/10"><X size={20} /></button>
            </div>
            <nav className="flex-1 space-y-4 overflow-y-auto">
              {NAV.map((g) => (
                <div key={g.group}>
                  <p className="mb-1 px-3 text-xs text-[var(--muted)]">{g.group}</p>
                  {g.items.map((i) => <NavItem key={i.to} item={i} layoutId="dr" onClick={onClose} />)}
                </div>
              ))}
            </nav>
            <button onClick={signOut} className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--muted)] hover:bg-white/5"><LogOut size={19} strokeWidth={1.8} />Sair</button>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
