import { useRef, useState } from "react";
import { motion, useSpring } from "framer-motion";

export function Tilt({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useSpring(0, { stiffness: 180, damping: 18 });
  const ry = useSpring(0, { stiffness: 180, damping: 18 });
  const [g, setG] = useState({ x: 50, y: 50, o: 0 });
  const move = (e: React.MouseEvent) => {
    const r = ref.current!.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    ry.set((x - 0.5) * 12); rx.set(-(y - 0.5) * 12); setG({ x: x * 100, y: y * 100, o: 1 });
  };
  const leave = () => { rx.set(0); ry.set(0); setG((s) => ({ ...s, o: 0 })); };
  return (
    <motion.div ref={ref} onMouseMove={move} onMouseLeave={leave} style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }} className={`relative overflow-hidden ${className}`}>
      {children}
      <div className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{ opacity: g.o, background: `radial-gradient(260px circle at ${g.x}% ${g.y}%, rgba(255,255,255,.2), transparent 60%)` }} />
    </motion.div>
  );
}
