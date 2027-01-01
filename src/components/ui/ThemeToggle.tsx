import { Moon, Sun } from "lucide-react";
import { chooseTheme, useActiveTheme } from "../../lib/useTheme";

/** Chave sol/lua: o marcador fica sobre o tema ativo */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const dark = useActiveTheme() === "dark";
  const icon = (on: boolean) => `relative grid h-8 w-8 place-items-center transition-colors duration-300 ${on ? "text-[var(--accent-ink)]" : "text-[var(--muted)]"}`;
  return (
    <button type="button" role="switch" aria-checked={dark} aria-label="Tema escuro" title={dark ? "Tema escuro ativo. Mudar para o claro" : "Tema claro ativo. Mudar para o escuro"}
      onClick={(e) => { e.currentTarget.focus(); chooseTheme(dark ? "light" : "dark"); }}
      className={`relative h-10 shrink-0 items-center rounded-full border border-[var(--line)] bg-white/5 px-1 ${className || "flex"}`}>
      <span className={`absolute left-1 h-8 w-8 rounded-full bg-[var(--accent)] shadow-md transition-transform duration-300 ${dark ? "translate-x-8" : ""}`} />
      <span className={icon(!dark)}><Sun size={16} /></span>
      <span className={icon(dark)}><Moon size={16} /></span>
    </button>
  );
}
