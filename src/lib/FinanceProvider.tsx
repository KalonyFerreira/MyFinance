import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Kind, Toast, Tx } from "./types";
import type { NewTx } from "./finance-context";
import { FinanceCtx } from "./finance-context";
import { LOCAL_SEED_MAX_ID } from "../data/seed";
import { supabase } from "./supabase";

const DEFAULT_BUDGETS: Record<string, number> = { Moradia: 1200, Mercado: 600, Lazer: 200, Transporte: 250, Outros: 150 };
type Row = { id: string; description: string; amount: number | string; type: Kind; category: string; date: string };
const fromRow = (r: Row): Tx => ({ id: r.id, desc: r.description, value: Number(r.amount), type: r.type, cat: r.category, date: r.date });
const toRow = (t: Tx, userId: string) => ({ id: t.id, user_id: userId, description: t.desc, amount: t.value, type: t.type, category: t.cat, date: t.date });
const uid = () => "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))).toString(16));

// Traz para a conta o que o usuário lançou antes no navegador (ignora os dados de exemplo antigos)
async function importLocal(userId: string): Promise<Tx[]> {
  const flag = `myfinance:imported:${userId}`;
  if (localStorage.getItem(flag)) return [];
  try {
    const old = JSON.parse(localStorage.getItem("myfinance:txs") ?? "[]") as (Omit<Tx, "id"> & { id: number })[];
    const mine = old.filter((t) => t.id > LOCAL_SEED_MAX_ID).map((t) => ({ ...t, id: uid() }));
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
  const [modalOpen, setModalOpen] = useState(false);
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
      const [t, b] = await Promise.all([
        supabase.from("transactions").select("*").order("date", { ascending: false }).order("created_at", { ascending: false }),
        supabase.from("budgets").select("category, monthly_limit"),
      ]);
      if (!alive) return;
      if (t.error || b.error) setToast({ id: Date.now(), msg: "Não foi possível carregar seus dados." });
      let loaded = ((t.data ?? []) as Row[]).map(fromRow);
      if (!t.error && loaded.length === 0) loaded = await importLocal(userId);
      if (!alive) return;
      setTxs(loaded);
      setSaved(Object.fromEntries((b.data ?? []).map((x) => [x.category as string, Number(x.monthly_limit)])));
      setReady(true);
    })();
    return () => { alive = false; };
  }, [userId]);

  const list = txs.filter((t) => t.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date));
  const sum = (k: Kind) => list.filter((t) => t.type === k).reduce((s, t) => s + t.value, 0);
  const byCat = list.filter((t) => t.type === "out").reduce<Record<string, number>>((m, t) => ({ ...m, [t.cat]: (m[t.cat] || 0) + t.value }), {});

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
    const tx: Tx = { id: uid(), desc: f.desc.trim(), value, type: f.type, cat: f.cat, date: `${month}-${day}` };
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
    <FinanceCtx.Provider value={{ month, setMonth, ready, list, income: sum("in"), expense: sum("out"), byCat, budgets: { ...DEFAULT_BUDGETS, ...saved }, setBudget, del, add, notify, toast, setToast, modalOpen, setModalOpen }}>
      {children}
    </FinanceCtx.Provider>
  );
}
