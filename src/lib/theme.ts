export type Theme = "dark" | "light" | "system";
export const getTheme = (): Theme => (localStorage.getItem("myfinance:theme") as Theme) || "dark";
export function applyTheme(t: Theme) {
  const light = t === "light" || (t === "system" && window.matchMedia("(prefers-color-scheme: light)").matches);
  document.documentElement.dataset.theme = light ? "light" : "dark";
  localStorage.setItem("myfinance:theme", t);
}
