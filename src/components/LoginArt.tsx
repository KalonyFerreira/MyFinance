import { motion } from "framer-motion";
import { EASE, MONTH_NAMES } from "../lib/constants";

/** O conceito do app em um desenho: saldo realizado até hoje e projeção para os próximos dias */
export function LoginArt() {
  const W = 520, H = 280;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-xl" role="img" aria-label="Gráfico ilustrativo: saldo até hoje e projeção">
      {[40, 100, 160, 220].map((y) => <line key={y} x1="20" x2="505" y1={y} y2={y} stroke="var(--line)" strokeDasharray="2 6" />)}
      {MONTH_NAMES.slice(6, 12).map((m, i) => <text key={m} x={20 + i * 96} y="262" fontSize="11" fill="var(--muted)">{m}</text>)}
      <line x1="360" x2="360" y1="24" y2="232" stroke="var(--muted)" strokeDasharray="3 5" opacity="0.6" />
      <text x="366" y="36" fontSize="11" fill="var(--muted)">hoje</text>
      <text x="440" y="82" fontSize="11" fill="var(--muted)">projeção</text>
      <motion.path d="M20 210 C70 200 90 150 140 160 S210 190 260 120 S330 90 360 60" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.8, ease: EASE }} />
      <motion.path d="M360 60 C390 40 420 72 460 50 S500 32 505 30" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeDasharray="6 8" opacity="0.7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, delay: 1.6, ease: EASE }} />
      <circle cx="360" cy="60" r="9" fill="var(--accent)" opacity="0.2" className="animate-pulse" />
      <circle cx="360" cy="60" r="4.5" fill="var(--accent)" />
    </svg>
  );
}
