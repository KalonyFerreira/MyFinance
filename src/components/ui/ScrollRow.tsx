import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

/** Linha rolável na horizontal com esmaecimento discreto nas bordas quando há mais conteúdo */
export function ScrollRow({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [fade, setFade] = useState({ l: false, r: false });
  useEffect(() => {
    const check = () => { const el = ref.current; if (el) setFade({ l: el.scrollLeft > 4, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 }); };
    check();
    const el = ref.current;
    el?.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => { el?.removeEventListener("scroll", check); window.removeEventListener("resize", check); };
  }, []);
  const mask = `linear-gradient(to right, ${fade.l ? "transparent 0, #000 28px" : "#000 0"}, ${fade.r ? "#000 calc(100% - 28px), transparent 100%" : "#000 100%"})`;
  return <div ref={ref} className="no-scrollbar min-w-0 overflow-x-auto" style={{ WebkitMaskImage: mask, maskImage: mask }}>{children}</div>;
}
