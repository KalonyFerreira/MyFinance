export type Theme = "dark" | "light" | "system";
export const getTheme = (): Theme => (localStorage.getItem("myfinance:theme") as Theme) || "dark";

/** Com animate=true, a troca usa a View Transitions API (um fade único e coordenado de toda a tela);
 *  sem suporte, cai numa transição de cores por CSS; com "reduzir movimento", troca na hora. */
export function applyTheme(t: Theme, animate = false) {
  const light = t === "light" || (t === "system" && window.matchMedia("(prefers-color-scheme: light)").matches);
  const root = document.documentElement;
  const set = () => { root.dataset.theme = light ? "light" : "dark"; };
  localStorage.setItem("myfinance:theme", t);
  if (!animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches || root.dataset.theme === (light ? "light" : "dark")) return set();
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (doc.startViewTransition) { doc.startViewTransition(set); return; }
  root.classList.add("theme-anim");
  set();
  setTimeout(() => root.classList.remove("theme-anim"), 500);
}
