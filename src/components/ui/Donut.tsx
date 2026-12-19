import { motion } from "framer-motion";
import { CATS, EASE } from "../../lib/constants";

export function Donut({ data }: { data: [string, number][] }) {
  const total = data.reduce((s, [, v]) => s + v, 0) || 1;
  const R = 50, C = 2 * Math.PI * R, gap = data.length > 1 ? 1.6 : 0;
  let acc = 0;
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
      <circle cx="60" cy="60" r={R} fill="none" stroke="var(--line)" strokeWidth="14" />
      {data.map(([cat, v]) => {
        const len = (v / total) * C;
        const el = <motion.circle key={cat} cx="60" cy="60" r={R} fill="none" stroke={CATS[cat]} strokeWidth="14" initial={false} animate={{ strokeDasharray: `${Math.max(len - gap, 0.01)} ${C}`, strokeDashoffset: -acc }} transition={{ duration: 0.8, ease: EASE }} />;
        acc += len;
        return el;
      })}
    </svg>
  );
}
