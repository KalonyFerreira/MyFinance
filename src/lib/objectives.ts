export const OBJECTIVES = [
  "Economizar dinheiro", "Organizar as finanças", "Sair das dívidas", "Controlar gastos",
  "Construir uma reserva de emergência", "Planejar objetivos futuros", "Acompanhar investimentos",
];
// Nomes da versão anterior, em que só dava para escolher um objetivo
const RENAMED: Record<string, string> = { "Organizar meus gastos": "Organizar as finanças", "Alcançar uma meta": "Planejar objetivos futuros" };

/** Objetivos salvos na conta, na ordem da lista. Contas antigas guardavam um único texto em `goal`. */
export function readObjectives(meta: { objectives?: unknown; goal?: unknown } | null | undefined): string[] {
  const saved: unknown[] = Array.isArray(meta?.objectives) ? meta.objectives : [meta?.goal];
  const names = new Set(saved.map((v) => (typeof v === "string" ? RENAMED[v] ?? v : "")));
  return OBJECTIVES.filter((o) => names.has(o));
}
/** Campos a gravar na conta; apaga o campo antigo para não existirem duas versões do mesmo dado */
export const objectivesPatch = (objectives: string[]) => ({ objectives, goal: null });
