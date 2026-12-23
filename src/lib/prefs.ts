import { useAuth } from "./auth-context";

/** Preferências do cadastro inicial. Só reordenam e destacam; nenhuma função some. */
export function usePrefs() {
  const { user } = useAuth();
  const m = (user?.user_metadata ?? {}) as { routine?: string; spend?: string };
  const card = m.spend === "Cartão e faturas";
  const monthly = m.routine === "Mensal / vencimentos";
  return {
    days: monthly ? 30 : 10,                                   // janela de lançamentos futuros
    paymentsTab: card ? 1 : 0,                                 // abre a Central em Faturas
    dueFirst: card || m.spend === "Contas fixas e recorrências" || monthly, // próximos lançamentos sobem na Home
    latestFirst: m.routine === "Diário rápido" || m.spend === "Pix e débito", // últimas transações primeiro
  };
}
