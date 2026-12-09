import { useEffect } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { EASE } from "../../lib/constants";
import { brl } from "../../lib/format";

export function Money({ value }: { value: number }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, brl);
  useEffect(() => { const c = animate(mv, value, { duration: 0.9, ease: EASE }); return () => c.stop(); }, [value, mv]);
  return <motion.span>{text}</motion.span>;
}
