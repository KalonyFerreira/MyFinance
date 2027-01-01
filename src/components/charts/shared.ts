import { useEffect, useLayoutEffect, useState } from "react";
import type { RefObject } from "react";
import { brl } from "../../lib/format";

export const compact = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", notation: "compact", maximumFractionDigits: 1 });
export const signed = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""} ${brl(Math.abs(v))}`.trim();

/** Marcas "redondas" do eixo de valores */
export function ticks(min: number, max: number) {
  const raw = (max - min || 1) / 4, mag = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * mag >= raw) ?? 10) * mag;
  const out: number[] = [];
  for (let v = Math.floor(min / step) * step; v < max + step - 1e-9; v += step) out.push(Math.round(v * 100) / 100);
  return out;
}

/** Largura real do contêiner, para desenhar sem esticar o SVG */
export function useWidth(ref: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}

/** No toque o destaque permanece após levantar o dedo; tocar fora fecha */
export function useOutside(ref: RefObject<HTMLElement | null>, close: () => void) {
  useEffect(() => {
    const out = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) close(); };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, [ref, close]);
}

/** Próximo índice para setas, Home e End; null quando a tecla não é de navegação */
export function step(key: string, from: number, n: number) {
  const to: Record<string, number> = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: n - 1 };
  return key in to ? Math.max(0, Math.min(n - 1, to[key])) : null;
}
