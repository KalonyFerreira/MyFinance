import { motion } from "framer-motion";
import { CATS, EASE } from "../../lib/constants";

export function Donut({ data }: { data: [string, number][] }) {
  const total = data.reduce((s, [, v]) => s + v, 0) || 1;
  const C = 2 * Math.PI * 52;
  let acc = 0;
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
      <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="11" />
      {data.map(([cat, v]) => {
        const len = (v / total) * C;
        const el = <motion.circle key={cat} cx="60" cy="60" r="52" fill="none" stroke={CATS[cat]} strokeWidth="11" strokeLinecap="round" initial={false}
          animate={{ strokeDasharray: `${Math.max(len - 6, 0.1)} ${C}`, strokeDashoffset: -acc - 3 }} transition={{ duration: 0.8, ease: EASE }} />;
        acc += len;
        return el;
      })}
    </svg>
  );
}
