import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

/** Tooltip ao lado do ponto (nunca por cima), trocando de lado perto da borda e sempre dentro do gráfico */
export function FloatingTip({ x, y, width, height, gap = 14, children }: { x: number; y: number; width: number; height: number; gap?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (el) setSize((s) => (s.w === el.offsetWidth && s.h === el.offsetHeight ? s : { w: el.offsetWidth, h: el.offsetHeight }));
  }, [children]);
  const side = x + gap + size.w <= width ? x + gap : x - gap - size.w;
  const left = Math.max(0, Math.min(width - size.w, side));
  const top = Math.max(0, Math.min(height - size.h, y - size.h / 2));
  return (
    <div ref={ref} className="sheet pointer-events-none absolute left-0 top-0 z-10 whitespace-nowrap rounded-xl px-3 py-2 transition-transform duration-100 ease-out motion-reduce:transition-none" style={{ transform: `translate(${left}px, ${top}px)`, visibility: size.w ? "visible" : "hidden" }}>
      {children}
    </div>
  );
}
