import type { Filter } from "./types";

// As cores são variáveis do index.css, com um valor para cada tema
export const CATS: Record<string, string> = {
  Moradia: "var(--cat-moradia)", Mercado: "var(--cat-mercado)", Lazer: "var(--cat-lazer)", Transporte: "var(--cat-transporte)",
  Outros: "var(--cat-outros)", Salário: "var(--cat-mercado)", Freelance: "var(--cat-transporte)",
};
export const NO_CAT = "var(--cat-none)";
export const catColor = (c: string) => CATS[c] ?? NO_CAT;
export const OUT = ["Moradia", "Mercado", "Lazer", "Transporte", "Outros"];
export const INC = ["Salário", "Freelance", "Outros"];
export const MONTHS: [string, string][] = [["2026-09", "Set"], ["2026-10", "Out"], ["2026-11", "Nov"], ["2026-12", "Dez"], ["2027-01", "Jan"]];
export const FILTERS: [Filter, string][] = [["all", "Todas"], ["in", "Receitas"], ["out", "Despesas"]];
export const EASE = [0.22, 1, 0.36, 1] as const;

export const MONTH_NAMES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
export const YEARS = [2026, 2027];
// Cores extras para orçamentos novos (nenhuma repete as cores das categorias padrão)
export const PALETTE = ["#b99cff", "#ff9de2", "#ffb36b", "#9be564", "#4fd1c5", "#e6a0ff", "#ffd166", "#8fb8ff", "#ff7a90", "#c3e88d", "#7fdbda", "#d4a5ff"];
/** O banco continua guardando o código da cor; na tela, cada uma vira a variável com o tom do tema */
export const themedColor = (hex: string) => {
  const i = PALETTE.indexOf(hex);
  return i >= 0 ? `var(--cat-extra-${i + 1})` : hex === "#a3a9c2" ? NO_CAT : hex;
};

export const ROUTINES = ["Diário rápido", "Semanal", "Mensal / vencimentos"];
export const SPENDS = ["Cartão e faturas", "Contas fixas e recorrências", "Pix e débito"];
