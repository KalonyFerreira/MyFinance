export type Kind = "in" | "out";
export type Filter = "all" | Kind;
export type Tx = { id: string; desc: string; value: number; type: Kind; cat: string; date: string; status: "paid" | "pending"; due: string | null; rec: string | null; src?: "card" };
export type Toast = { id: number; msg: string; undo?: () => void };

export type Contribution = { id: string; amount: number; date: string };
export type Goal = { id: string; name: string; target: number; deadline: string | null; contributions: Contribution[] };

export type Account = { id: string; name: string; kind: string; initial: number };
export type Transfer = { id: string; from: string; to: string; amount: number; date: string; note: string };

export type Bill = { id: string; desc: string; value: number; type: Kind; cat: string; due: string; paid: boolean; acc: string | null };
export type Freq = "weekly" | "monthly" | "yearly";
export type Recurring = { id: string; desc: string; value: number; type: Kind; cat: string; freq: Freq; start: string; end: string | null; last: string | null; acc: string | null };

export type Card = { id: string; name: string; closing: number; due: number };
export type Purchase = { id: string; card: string; desc: string; cat: string; total: number; n: number; date: string };
export type Installment = { id: string; purchase: string; card: string; num: number; amount: number; month: string };
export type Payment = { id: string; card: string; month: string; amount: number; date: string };
export type InvoiceItem = Omit<Installment, "purchase"> & { purchase: Purchase };
export type Invoice = {
  key: string; card: Card; month: string; closing: string; due: string;
  total: number; paid: number; remaining: number;
  phase: "open" | "future" | "closed";
  state: "open" | "future" | "closed" | "partial" | "paid" | "overdue";
  items: InvoiceItem[]; payments: Payment[];
};
