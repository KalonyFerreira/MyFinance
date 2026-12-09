import { AnimatePresence, motion } from "framer-motion";
import { EASE } from "../lib/constants";
import { useFinance } from "../lib/finance-context";
import { Check } from "./ui/Feedback";

export function Toaster() {
  const { toast, setToast } = useFinance();
  return (
      <div className="pointer-events-none fixed inset-x-0 bottom-24 lg:bottom-6 z-50 flex justify-center">
        <AnimatePresence>
          {toast && (
            <motion.div key={toast.id} initial={{ opacity: 0, y: 20, scale: 0.95, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }} exit={{ opacity: 0, y: 10, scale: 0.95, filter: "blur(6px)" }}
              transition={{ duration: 0.3, ease: EASE }} className="glass pointer-events-auto flex items-center gap-3 rounded-full px-5 py-3 text-sm">
              <Check />{toast.msg}
              {toast.undo && <button onClick={() => { toast.undo!(); setToast(null); }} className="font-semibold text-[var(--accent)] hover:underline">Desfazer</button>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
  );
}
