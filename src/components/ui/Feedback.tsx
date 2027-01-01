import { motion } from "framer-motion";
import { EASE } from "../../lib/constants";

export const Check = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="var(--pos)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.1, ease: EASE }} />
  </svg>
);

export const Sk = ({ c = "" }: { c?: string }) => (
  <motion.div animate={{ opacity: [0.35, 0.8, 0.35] }} transition={{ duration: 1.4, repeat: Infinity }} className={`rounded-3xl bg-white/10 ${c}`} />
);
