export type Kind = "in" | "out";
export type Filter = "all" | Kind;
export type Tx = { id: string; desc: string; value: number; type: Kind; cat: string; date: string };
export type Toast = { id: number; msg: string; undo?: () => void };

export type Contribution = { id: string; amount: number; date: string };
export type Goal = { id: string; name: string; target: number; deadline: string | null; contributions: Contribution[] };
