import { createContext, useContext } from "react";
import type { Account, Bill, Goal, Recurring, Kind, Toast, Transfer, Tx } from "./types";

export type NewTx = { desc: string; value: string; type: Kind; cat: string; acc: string | null };
export type Finance = {
  month: string; setMonth: (m: string) => void; ready: boolean;
  list: Tx[]; income: number; expense: number; byCat: Record<string, number>;
  budgets: Record<string, number>; setBudget: (cat: string, v: number) => void;
  del: (t: Tx) => void; add: (f: NewTx) => boolean; notify: (m: string, undo?: () => void) => void;
  toast: Toast | null; setToast: (t: Toast | null) => void;
  outCats: string[]; addBudget: (name: string, limit: number) => boolean; delBudget: (cat: string) => void;
  accounts: Account[]; transfers: Transfer[]; balances: Record<string, number>;
  addAccount: (name: string, kind: string, initial: number) => void; delAccount: (a: Account) => void;
  transfer: (from: string, to: string, amount: number, note: string) => void; delTransfer: (x: Transfer) => void;
  bills: Bill[]; addBill: (b: Omit<Bill, "id" | "paid">) => void; payBill: (b: Bill) => void; delBill: (b: Bill) => void;
  recurring: Recurring[]; addRecurring: (r: Omit<Recurring, "id" | "last">) => void; delRecurring: (r: Recurring) => void;
  pending: { r: Recurring; dates: string[] }[]; generate: () => void;
  all: Tx[];
  editing: Tx | null; openEdit: (t: Tx) => void; update: (id: string, f: NewTx) => boolean;
  prev: { income: number; expense: number }; total: number;
  goals: Goal[]; addGoal: (name: string, target: number, deadline: string | null) => void;
  delGoal: (g: Goal) => void; contribute: (goalId: string, amount: number) => void;
  modalOpen: boolean; setModalOpen: (o: boolean) => void;
};
export const FinanceCtx = createContext<Finance | null>(null);
export function useFinance() {
  const c = useContext(FinanceCtx);
  if (!c) throw new Error("useFinance precisa estar dentro de FinanceProvider");
  return c;
}
