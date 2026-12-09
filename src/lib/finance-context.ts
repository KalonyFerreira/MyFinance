import { createContext, useContext } from "react";
import type { Kind, Toast, Tx } from "./types";

export type NewTx = { desc: string; value: string; type: Kind; cat: string };
export type Finance = {
  month: string; setMonth: (m: string) => void; ready: boolean;
  list: Tx[]; income: number; expense: number; byCat: Record<string, number>;
  budgets: Record<string, number>; setBudget: (cat: string, v: number) => void;
  del: (t: Tx) => void; add: (f: NewTx) => boolean; notify: (m: string, undo?: () => void) => void;
  toast: Toast | null; setToast: (t: Toast | null) => void;
  modalOpen: boolean; setModalOpen: (o: boolean) => void;
};
export const FinanceCtx = createContext<Finance | null>(null);
export function useFinance() {
  const c = useContext(FinanceCtx);
  if (!c) throw new Error("useFinance precisa estar dentro de FinanceProvider");
  return c;
}
