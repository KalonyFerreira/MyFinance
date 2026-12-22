import { createContext, useContext } from "react";
import type { Card, Goal, Invoice, Kind, Payment, Purchase, Recurring, Toast, Tx } from "./types";

export type NewTx = { desc: string; value: string; type: Kind; cat: string };
export type NewPurchase = { card: string; desc: string; cat: string; total: number; n: number; date: string };
export type Scheduled = { desc: string; value: number; type: Kind; cat: string; due: string };
export type Finance = {
  month: string; setMonth: (m: string) => void; ready: boolean;
  list: Tx[]; income: number; expense: number; byCat: Record<string, number>;
  budgets: Record<string, number>; setBudget: (cat: string, v: number) => void;
  outCats: string[]; addBudget: (name: string, limit: number) => boolean; delBudget: (cat: string) => void;
  del: (t: Tx) => void; add: (f: NewTx) => boolean; notify: (m: string, undo?: () => void) => void;
  editing: Tx | null; openEdit: (t: Tx) => void; update: (id: string, f: NewTx) => boolean;
  prev: { income: number; expense: number };
  total: number; projected: number; all: Tx[];
  scheduled: Tx[]; addScheduled: (s: Scheduled) => void; settle: (t: Tx) => void;
  goals: Goal[]; addGoal: (name: string, target: number, deadline: string | null) => void;
  delGoal: (g: Goal) => void; contribute: (goalId: string, amount: number) => void;
  recurring: Recurring[]; addRecurring: (r: Omit<Recurring, "id" | "last">) => void; delRecurring: (r: Recurring) => void;
  cards: Card[]; purchases: Purchase[]; invoices: Invoice[]; payments: Payment[];
  addCard: (name: string, closing: number, due: number) => boolean; delCard: (c: Card) => void;
  addPurchase: (f: NewPurchase) => boolean; delPurchase: (p: Purchase) => void;
  payInvoice: (inv: Invoice, amount: number) => boolean; delPayment: (p: Payment) => void;
  toast: Toast | null; setToast: (t: Toast | null) => void;
  modalOpen: boolean; setModalOpen: (o: boolean) => void;
};
export const FinanceCtx = createContext<Finance | null>(null);
export function useFinance() {
  const c = useContext(FinanceCtx);
  if (!c) throw new Error("useFinance precisa estar dentro de FinanceProvider");
  return c;
}
