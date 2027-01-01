import { themeTransition } from "./themeTransition";

export type Theme = "dark" | "light" | "system";
export const getTheme = (): Theme => (localStorage.getItem("myfinance:theme") as Theme) || "dark";
const BAR = { dark: "#070a14", light: "#eef1f8" }; // mesma cor de --bg, para a barra do navegador

export function applyTheme(t: Theme, animate = false) {
  const next = t === "light" || (t === "system" && window.matchMedia("(prefers-color-scheme: light)").matches) ? "light" : "dark";
  const root = document.documentElement;
  const set = () => {
    root.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BAR[next]);
  };
  localStorage.setItem("myfinance:theme", t);
  if (!animate || root.dataset.theme === next) return set();
  themeTransition(set);
}
