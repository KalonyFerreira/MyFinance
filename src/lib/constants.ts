import type { Filter } from "./types";

export const CATS: Record<string, string> = {
  Moradia: "#7aa7ff", Mercado: "#6fd6a5", Lazer: "#f5c26b", Transporte: "#5fd0e0",
  Outros: "#ff8a8a", Salário: "#6fd6a5", Freelance: "#5fd0e0",
};
export const OUT = ["Moradia", "Mercado", "Lazer", "Transporte", "Outros"];
export const INC = ["Salário", "Freelance", "Outros"];
export const MONTHS: [string, string][] = [["2026-09", "Set"], ["2026-10", "Out"], ["2026-11", "Nov"], ["2026-12", "Dez"], ["2027-01", "Jan"]];
export const FILTERS: [Filter, string][] = [["all", "Todas"], ["in", "Receitas"], ["out", "Despesas"]];
export const EASE = [0.22, 1, 0.36, 1] as const;

export const GOALS = ["Organizar meus gastos", "Economizar dinheiro", "Sair das dívidas", "Alcançar uma meta", "Acompanhar investimentos"];

export const MONTH_NAMES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
export const YEARS = [2026, 2027];
// Cores extras para orçamentos novos (nenhuma repete as cores das categorias padrão)
export const PALETTE = ["#b99cff", "#ff9de2", "#ffb36b", "#9be564", "#4fd1c5", "#e6a0ff", "#ffd166", "#8fb8ff", "#ff7a90", "#c3e88d", "#7fdbda", "#d4a5ff"];

export const ROUTINES = ["Diário rápido", "Semanal", "Mensal / vencimentos"];
export const SPENDS = ["Cartão e faturas", "Contas fixas e recorrências", "Pix e débito"];
