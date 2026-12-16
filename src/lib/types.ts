export type Kind = "in" | "out";
export type Filter = "all" | Kind;
export type Tx = { id: string; desc: string; value: number; type: Kind; cat: string; date: string; acc: string | null };
export type Toast = { id: number; msg: string; undo?: () => void };

export type Contribution = { id: string; amount: number; date: string };
export type Goal = { id: string; name: string; target: number; deadline: string | null; contributions: Contribution[] };

export type Account = { id: string; name: string; kind: string; initial: number };
export type Transfer = { id: string; from: string; to: string; amount: number; date: string; note: string };

export type Bill = { id: string; desc: string; value: number; type: Kind; cat: string; due: string; paid: boolean; acc: string | null };
export type Freq = "weekly" | "monthly" | "yearly";
export type Recurring = { id: string; desc: string; value: number; type: Kind; cat: string; freq: Freq; start: string; end: string | null; last: string | null; acc: string | null };
