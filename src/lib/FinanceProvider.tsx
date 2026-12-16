import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Account, Goal, Kind, Toast, Transfer, Tx } from "./types";
import type { NewTx } from "./finance-context";
import { FinanceCtx } from "./finance-context";
import { LOCAL_SEED_MAX_ID } from "../data/seed";
import { supabase } from "./supabase";

const DEFAULT_BUDGETS: Record<string, number> = { Moradia: 1200, Mercado: 600, Lazer: 200, Transporte: 250, Outros: 150 };
type Row = { id: string; description: string; amount: number | string; type: Kind; category: string; date: string; account_id: string | null };
const fromRow = (r: Row): Tx => ({ id: r.id, desc: r.description, value: Number(r.amount), type: r.type, cat: r.category, date: r.date, acc: r.account_id });
type GRow = { id: string; name: string; target: number | string; deadline: string | null };
type CRow = { id: string; goal_id: string; amount: number | string; created_at: string };
const toRow = (t: Tx, userId: string) => ({ id: t.id, user_id: userId, description: t.desc, amount: t.value, type: t.type, category: t.cat, date: t.date, account_id: t.acc });
const uid = () => "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))).toString(16));

// Traz para a conta o que o usuário lançou antes no navegador (ignora os dados de exemplo antigos)
async function importLocal(userId: string): Promise<Tx[]> {
  const flag = `myfinance:imported:${userId}`;
  if (localStorage.getItem(flag)) return [];
  try {
    const old = JSON.parse(localStorage.getItem("myfinance:txs") ?? "[]") as (Omit<Tx, "id" | "acc"> & { id: number })[];
    const mine = old.filter((t) => t.id > LOCAL_SEED_MAX_ID).map((t) => ({ ...t, id: uid(), acc: null }));
    if (mine.length) {
      const { error } = await supabase.from("transactions").insert(mine.map((t) => toRow(t, userId)));
      if (error) return [];
    }
    localStorage.setItem(flag, "1");
    return mine;
  } catch { return []; }
}

export function FinanceProvider({ children, userId }: { children: ReactNode; userId: string }) {
  const [txs, setTxs] = useState<Tx[]>([]);
  const [saved, setSaved] = useState<Record<string, number>>({});
  const [month, setMonth] = useState("2026-12");
  const [modalOpen, setModalOpenRaw] = useState(false);
  const [editing, setEditing] = useState<Tx | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const setModalOpen = (o: boolean) => { setModalOpenRaw(o); if (!o) setEditing(null); };
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  const notify = (msg: string, undo?: () => void) => {
    const id = Date.now();
    setToast({ id, msg, undo });
    setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 4500);
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      const [t, b, g, c, a, tr] = await Promise.all([
        supabase.from("transactions").select("*").order("date", { ascending: false }).order("created_at", { ascending: false }),
        supabase.from("budgets").select("category, monthly_limit"),
        supabase.from("goals").select("id, name, target, deadline").order("created_at"),
        supabase.from("goal_contributions").select("id, goal_id, amount, created_at").order("created_at", { ascending: false }),
        supabase.from("accounts").select("id, name, kind, initial_balance").order("created_at"),
        supabase.from("transfers").select("id, from_account, to_account, amount, date, note").order("date", { ascending: false }).order("created_at", { ascending: false }),
      ]);
      if (!alive) return;
      if (t.error || b.error) setToast({ id: Date.now(), msg: "Não foi possível carregar seus dados." });
      let loaded = ((t.data ?? []) as Row[]).map(fromRow);
      if (!t.error && loaded.length === 0) loaded = await importLocal(userId);
      if (!alive) return;
      setTxs(loaded);
      setSaved(Object.fromEntries((b.data ?? []).map((x) => [x.category as string, Number(x.monthly_limit)])));
      const cs = (c.data ?? []) as CRow[];
      setGoals(((g.data ?? []) as GRow[]).map((r) => ({ id: r.id, name: r.name, target: Number(r.target), deadline: r.deadline,
        contributions: cs.filter((x) => x.goal_id === r.id).map((x) => ({ id: x.id, amount: Number(x.amount), date: x.created_at })) })));
      setAccounts((a.data ?? []).map((r) => ({ id: r.id, name: r.name, kind: r.kind, initial: Number(r.initial_balance) })));
      setTransfers((tr.data ?? []).map((r) => ({ id: r.id, from: r.from_account, to: r.to_account, amount: Number(r.amount), date: r.date, note: r.note ?? "" })));
      setReady(true);
    })();
    return () => { alive = false; };
  }, [userId]);

  const list = txs.filter((t) => t.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date));
  const sum = (k: Kind) => list.filter((t) => t.type === k).reduce((s, t) => s + t.value, 0);
  const byCat = list.filter((t) => t.type === "out").reduce<Record<string, number>>((m, t) => ({ ...m, [t.cat]: (m[t.cat] || 0) + t.value }), {});

  const [y, m] = month.split("-").map(Number);
  const pm = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
  const monthSum = (mm: string, k: Kind) => txs.filter((t) => t.date.startsWith(mm) && t.type === k).reduce((s, t) => s + t.value, 0);
  const prev = { income: monthSum(pm, "in"), expense: monthSum(pm, "out") };
  const total = txs.reduce((s, t) => s + (t.type === "in" ? t.value : -t.value), 0);

  const openEdit = (t: Tx) => { setEditing(t); setModalOpenRaw(true); };
  const update = (id: string, f: NewTx) => {
    const old = txs.find((x) => x.id === id);
    const value = parseFloat(f.value.replace(",", "."));
    if (!old || !f.desc.trim() || !(value > 0)) return false;
    const nt: Tx = { ...old, desc: f.desc.trim(), value, type: f.type, cat: f.cat, acc: f.acc };
    setTxs((p) => p.map((x) => (x.id === id ? nt : x)));
    supabase.from("transactions").update({ description: nt.desc, amount: nt.value, type: nt.type, category: nt.cat, account_id: nt.acc }).eq("id", id).then(({ error }) => {
      if (error) { setTxs((p) => p.map((x) => (x.id === id ? old : x))); notify("Não foi possível salvar a edição."); }
    });
    setModalOpen(false); notify("Transação atualizada");
    return true;
  };
  const addGoal = (name: string, target: number, deadline: string | null) => {
    const goal: Goal = { id: uid(), name, target, deadline, contributions: [] };
    setGoals((p) => [...p, goal]);
    supabase.from("goals").insert({ id: goal.id, user_id: userId, name, target, deadline }).then(({ error }) => {
      if (error) { setGoals((p) => p.filter((x) => x.id !== goal.id)); notify("Não foi possível criar a meta."); }
    });
    notify("Meta criada");
  };
  const delGoal = (g: Goal) => {
    setGoals((p) => p.filter((x) => x.id !== g.id));
    supabase.from("goals").delete().eq("id", g.id).then(({ error }) => {
      if (error) { setGoals((p) => [...p, g]); notify("Não foi possível excluir a meta."); }
    });
    notify("Meta excluída");
  };
  const contribute = (goalId: string, amount: number) => {
    const c = { id: uid(), amount, date: new Date().toISOString() };
    setGoals((p) => p.map((g) => (g.id === goalId ? { ...g, contributions: [c, ...g.contributions] } : g)));
    supabase.from("goal_contributions").insert({ id: c.id, goal_id: goalId, user_id: userId, amount }).then(({ error }) => {
      if (error) { setGoals((p) => p.map((g) => (g.id === goalId ? { ...g, contributions: g.contributions.filter((x) => x.id !== c.id) } : g))); notify("Não foi possível registrar o aporte."); }
    });
    notify("Aporte registrado");
  };

  const balances = Object.fromEntries(accounts.map((a) => [a.id, Math.round((a.initial
    + txs.filter((t) => t.acc === a.id).reduce((s, t) => s + (t.type === "in" ? t.value : -t.value), 0)
    + transfers.reduce((s, x) => s + (x.to === a.id ? x.amount : 0) - (x.from === a.id ? x.amount : 0), 0)) * 100) / 100]));
  const addAccount = (name: string, kind: string, initial: number) => {
    const acc: Account = { id: uid(), name, kind, initial };
    setAccounts((p) => [...p, acc]);
    supabase.from("accounts").insert({ id: acc.id, user_id: userId, name, kind, initial_balance: initial }).then(({ error }) => {
      if (error) { setAccounts((p) => p.filter((x) => x.id !== acc.id)); notify("Não foi possível criar a conta."); }
    });
    notify("Conta criada");
  };
  const delAccount = (a: Account) => {
    const snap = { txs, transfers };
    setAccounts((p) => p.filter((x) => x.id !== a.id));
    setTransfers((p) => p.filter((x) => x.from !== a.id && x.to !== a.id));
    setTxs((p) => p.map((x) => (x.acc === a.id ? { ...x, acc: null } : x)));
    supabase.from("accounts").delete().eq("id", a.id).then(({ error }) => {
      if (error) { setAccounts((p) => [...p, a]); setTransfers(snap.transfers); setTxs(snap.txs); notify("Não foi possível excluir a conta."); }
    });
    notify("Conta excluída");
  };
  const transfer = (from: string, to: string, amount: number, note: string) => {
    const x: Transfer = { id: uid(), from, to, amount, note, date: new Date().toLocaleDateString("sv-SE") };
    setTransfers((p) => [x, ...p]);
    supabase.from("transfers").insert({ id: x.id, user_id: userId, from_account: from, to_account: to, amount, date: x.date, note }).then(({ error }) => {
      if (error) { setTransfers((p) => p.filter((y) => y.id !== x.id)); notify("Não foi possível transferir."); }
    });
    notify("Transferência realizada");
  };
  const delTransfer = (x: Transfer) => {
    setTransfers((p) => p.filter((y) => y.id !== x.id));
    supabase.from("transfers").delete().eq("id", x.id).then(({ error }) => {
      if (error) { setTransfers((p) => [x, ...p]); notify("Não foi possível excluir a transferência."); }
    });
    notify("Transferência excluída");
  };

  const del = (t: Tx) => {
    setTxs((p) => p.filter((x) => x.id !== t.id));
    supabase.from("transactions").delete().eq("id", t.id).then(({ error }) => {
      if (error) { setTxs((p) => [t, ...p]); notify("Não foi possível excluir."); }
    });
    notify("Transação excluída", () => {
      setTxs((p) => [t, ...p]);
      supabase.from("transactions").insert(toRow(t, userId)).then(({ error }) => { if (error) notify("Não foi possível desfazer."); });
    });
  };
  const add = (f: NewTx) => {
    const value = parseFloat(f.value.replace(",", "."));
    if (!f.desc.trim() || !(value > 0)) return false;
    const day = String(Math.min(new Date().getDate(), 28)).padStart(2, "0");
    const tx: Tx = { id: uid(), desc: f.desc.trim(), value, type: f.type, cat: f.cat, acc: f.acc, date: `${month}-${day}` };
    setTxs((p) => [tx, ...p]);
    supabase.from("transactions").insert(toRow(tx, userId)).then(({ error }) => {
      if (error) { setTxs((p) => p.filter((x) => x.id !== tx.id)); notify("Não foi possível salvar. Tente de novo."); }
    });
    setModalOpen(false); notify("Transação salva");
    return true;
  };
  const setBudget = (cat: string, v: number) => {
    setSaved((b) => ({ ...b, [cat]: v }));
    supabase.from("budgets").upsert({ user_id: userId, category: cat, monthly_limit: v }, { onConflict: "user_id,category" }).then(({ error }) => {
      if (error) notify("Não foi possível salvar o limite.");
    });
  };
  return (
    <FinanceCtx.Provider value={{ month, setMonth, ready, list, income: sum("in"), expense: sum("out"), byCat, budgets: { ...DEFAULT_BUDGETS, ...saved }, setBudget, del, add, editing, openEdit, update, prev, total, goals, addGoal, delGoal, contribute, accounts, transfers, balances, addAccount, delAccount, transfer, delTransfer, notify, toast, setToast, modalOpen, setModalOpen }}>
      {children}
    </FinanceCtx.Provider>
  );
}
