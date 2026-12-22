import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Card, Goal, Installment, Invoice, Kind, Payment, Purchase, Recurring, Toast, Tx } from "./types";
import type { NewPurchase, NewTx, Scheduled } from "./finance-context";
import { buildInvoices, canPay, cashBalance, chargesFrom, makeInstallments, projectedBalance, round2 } from "./cards";
import { FinanceCtx } from "./finance-context";
import { LOCAL_SEED_MAX_ID } from "../data/seed";
import { supabase } from "./supabase";
import { CATS, OUT, PALETTE } from "./constants";

const DEFAULT_BUDGETS: Record<string, number> = { Moradia: 1200, Mercado: 600, Lazer: 200, Transporte: 250, Outros: 150 };
const ymd = (offsetDays = 0) => new Date(Date.now() + offsetDays * 864e5).toLocaleDateString("sv-SE");
const PROJECTION_DAYS = 30; // janela do saldo projetado
const GENERATE_DAYS = 60; // até onde as recorrências geram lançamentos futuros

type Row = { id: string; description: string; amount: number | string; type: Kind; category: string; date: string; status: "paid" | "pending"; due_date: string | null; recurring_id: string | null };
type GRow = { id: string; name: string; target: number | string; deadline: string | null };
type CRow = { id: string; goal_id: string; amount: number | string; created_at: string };
type BRow = { category: string; monthly_limit: number | string; color: string | null };
const defaultMonth = () => { const d = ymd().slice(0, 7); return d >= "2026-01" && d <= "2027-12" ? d : "2026-12"; };
const fromRow = (r: Row): Tx => ({ id: r.id, desc: r.description, value: Number(r.amount), type: r.type, cat: r.category, date: r.date, status: r.status, due: r.due_date, rec: r.recurring_id });
const toRow = (t: Tx, userId: string) => ({ id: t.id, user_id: userId, description: t.desc, amount: t.value, type: t.type, category: t.cat, date: t.date, status: t.status, due_date: t.due, paid_at: t.status === "paid" ? t.date : null, recurring_id: t.rec });
const uid = () => "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))).toString(16));

// Datas de uma recorrência até o limite informado que ainda não viraram lançamento
function occurrences(r: Recurring, until: string): string[] {
  const out: string[] = [];
  const [y0, m0, d0] = r.start.split("-").map(Number);
  for (let k = 0; k < 600; k++) {
    let d: Date;
    if (r.freq === "weekly") d = new Date(Date.UTC(y0, m0 - 1, d0 + 7 * k));
    else {
      const ym = new Date(Date.UTC(y0, m0 - 1 + (r.freq === "yearly" ? 12 * k : k), 1));
      const dim = new Date(Date.UTC(ym.getUTCFullYear(), ym.getUTCMonth() + 1, 0)).getUTCDate();
      d = new Date(Date.UTC(ym.getUTCFullYear(), ym.getUTCMonth(), Math.min(d0, dim)));
    }
    const s = d.toISOString().slice(0, 10);
    if (s > until || (r.end && s > r.end)) break;
    if (!r.last || s > r.last) out.push(s);
  }
  return out;
}

// Traz para a conta o que o usuário lançou antes no navegador (ignora os dados de exemplo antigos)
async function importLocal(userId: string): Promise<Tx[]> {
  const flag = `myfinance:imported:${userId}`;
  if (localStorage.getItem(flag)) return [];
  try {
    const old = JSON.parse(localStorage.getItem("myfinance:txs") ?? "[]") as { id: number; desc: string; value: number; type: Kind; cat: string; date: string }[];
    const mine = old.filter((t) => t.id > LOCAL_SEED_MAX_ID).map((t): Tx => ({ ...t, id: uid(), status: "paid", due: null, rec: null }));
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
  const [month, setMonth] = useState(defaultMonth);
  const [modalOpen, setModalOpenRaw] = useState(false);
  const [editing, setEditing] = useState<Tx | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [recurring, setRecurring] = useState<Recurring[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [installments, setInstallments] = useState<Installment[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const setModalOpen = (o: boolean) => { setModalOpenRaw(o); if (!o) setEditing(null); };

  const notify = (msg: string, undo?: () => void) => {
    const id = Date.now();
    setToast({ id, msg, undo });
    setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 4500);
  };

  // Recorrências geram lançamentos pendentes (com vencimento) em vez de uma tela separada
  const runRecurring = async (recs: Recurring[]) => {
    const until = ymd(GENERATE_DAYS);
    const made: Tx[] = recs.flatMap((r) => occurrences(r, until).map((d): Tx => ({ id: uid(), desc: r.desc, value: r.value, type: r.type, cat: r.cat, date: d, status: "pending", due: d, rec: r.id })));
    if (!made.length) return;
    const { error } = await supabase.from("transactions").upsert(made.map((t) => toRow(t, userId)), { onConflict: "recurring_id,due_date", ignoreDuplicates: true });
    if (error) { notify("Não foi possível gerar os lançamentos recorrentes."); return; }
    const lastOf = (id: string) => made.filter((m) => m.rec === id).map((m) => m.date).sort().pop();
    await Promise.all(recs.map((r) => { const l = lastOf(r.id); return l ? supabase.from("recurring").update({ last_generated: l }).eq("id", r.id) : null; }));
    setTxs((p) => [...made, ...p]);
    setRecurring((p) => p.map((r) => ({ ...r, last: lastOf(r.id) ?? r.last })));
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      const [t, b, g, c, rc, cd, pu, ins, pay] = await Promise.all([
        supabase.from("transactions").select("*").order("date", { ascending: false }).order("created_at", { ascending: false }),
        supabase.from("budgets").select("category, monthly_limit, color"),
        supabase.from("goals").select("id, name, target, deadline").order("created_at"),
        supabase.from("goal_contributions").select("id, goal_id, amount, created_at").order("created_at", { ascending: false }),
        supabase.from("recurring").select("id, description, amount, type, category, frequency, start_date, end_date, last_generated, account_id").order("created_at"),
        supabase.from("cards").select("id, name, closing_day, due_day").order("created_at"),
        supabase.from("card_purchases").select("id, card_id, description, category, total, installments, purchase_date").order("purchase_date", { ascending: false }),
        supabase.from("card_installments").select("id, purchase_id, card_id, number, amount, invoice_month"),
        supabase.from("card_payments").select("id, card_id, invoice_month, amount, paid_at").order("paid_at"),
      ]);
      if (!alive) return;
      if (t.error || b.error) setToast({ id: Date.now(), msg: "Não foi possível carregar seus dados." });
      let loaded = ((t.data ?? []) as Row[]).map(fromRow);
      if (!t.error && loaded.length === 0) loaded = await importLocal(userId);
      if (!alive) return;
      setTxs(loaded);
      let rows = (b.data ?? []) as BRow[];
      if (!b.error) {
        const { data: u } = await supabase.auth.getUser();
        if (!u.user?.user_metadata?.budgets_seeded) {
          const missing = Object.entries(DEFAULT_BUDGETS).filter(([cat]) => !rows.some((r) => r.category === cat));
          if (missing.length) {
            const { error } = await supabase.from("budgets").insert(missing.map(([category, monthly_limit]) => ({ user_id: userId, category, monthly_limit })));
            if (!error) rows = [...rows, ...missing.map(([category, monthly_limit]): BRow => ({ category, monthly_limit, color: null }))];
          }
          await supabase.auth.updateUser({ data: { budgets_seeded: true } });
        }
      }
      rows.forEach((r) => { if (r.color && !CATS[r.category]) CATS[r.category] = r.color; });
      setSaved(Object.fromEntries(rows.map((r) => [r.category, Number(r.monthly_limit)])));
      const cs = (c.data ?? []) as CRow[];
      setGoals(((g.data ?? []) as GRow[]).map((r) => ({ id: r.id, name: r.name, target: Number(r.target), deadline: r.deadline,
        contributions: cs.filter((x) => x.goal_id === r.id).map((x) => ({ id: x.id, amount: Number(x.amount), date: x.created_at })) })));
      const recs: Recurring[] = (rc.data ?? []).map((r) => ({ id: r.id, desc: r.description, value: Number(r.amount), type: r.type, cat: r.category, freq: r.frequency, start: r.start_date, end: r.end_date, last: r.last_generated, acc: r.account_id }));
      setRecurring(recs);
      setCards((cd.data ?? []).map((r) => ({ id: r.id, name: r.name, closing: r.closing_day, due: r.due_day })));
      setPurchases((pu.data ?? []).map((r) => ({ id: r.id, card: r.card_id, desc: r.description, cat: r.category, total: Number(r.total), n: r.installments, date: r.purchase_date })));
      setInstallments((ins.data ?? []).map((r) => ({ id: r.id, purchase: r.purchase_id, card: r.card_id, num: r.number, amount: Number(r.amount), month: r.invoice_month })));
      setPayments((pay.data ?? []).map((r) => ({ id: r.id, card: r.card_id, month: r.invoice_month, amount: Number(r.amount), date: r.paid_at })));
      setReady(true);
      if (!rc.error) await runRecurring(recs);
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // ---- derivados (uma única fonte: a lista de lançamentos)
  const today = ymd();
  const invoices = buildInvoices(cards, purchases, installments, payments, today);
  // Despesas do cartão entram nas análises pela competência e não mexem no saldo; o pagamento da fatura não é despesa
  const realized = [...txs.filter((t) => t.status === "paid"), ...chargesFrom(purchases, installments)];
  const scheduled = txs.filter((t) => t.status === "pending").sort((a, b) => a.date.localeCompare(b.date));
  const list = realized.filter((t) => t.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date));
  const sum = (k: Kind) => list.filter((t) => t.type === k).reduce((s, t) => s + t.value, 0);
  const byCat = list.filter((t) => t.type === "out").reduce<Record<string, number>>((m, t) => ({ ...m, [t.cat]: (m[t.cat] || 0) + t.value }), {});
  const total = cashBalance(txs, payments, today);
  const projected = projectedBalance(total, scheduled, invoices, ymd(PROJECTION_DAYS));
  const [y, m] = month.split("-").map(Number);
  const pm = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
  const monthSum = (mm: string, k: Kind) => realized.filter((t) => t.date.startsWith(mm) && t.type === k).reduce((s, t) => s + t.value, 0);
  const prev = { income: monthSum(pm, "in"), expense: monthSum(pm, "out") };

  // ---- lançamentos
  const insertTx = (tx: Tx, failMsg: string) => {
    supabase.from("transactions").insert(toRow(tx, userId)).then(({ error }) => {
      if (error) { setTxs((p) => p.filter((x) => x.id !== tx.id)); notify(failMsg); }
    });
  };
  const add = (f: NewTx) => {
    const value = parseFloat(f.value.replace(",", "."));
    if (!f.desc.trim() || !(value > 0)) return false;
    const date = `${month}-${String(Math.min(new Date().getDate(), 28)).padStart(2, "0")}`;
    const future = date > today;
    const tx: Tx = { id: uid(), desc: f.desc.trim(), value, type: f.type, cat: f.cat, date, status: future ? "pending" : "paid", due: future ? date : null, rec: null };
    setTxs((p) => [tx, ...p]);
    insertTx(tx, "Não foi possível salvar. Tente de novo.");
    setModalOpen(false); notify(future ? "Lançamento agendado" : "Transação salva");
    return true;
  };
  const addScheduled = (s: Scheduled) => {
    const tx: Tx = { id: uid(), desc: s.desc, value: s.value, type: s.type, cat: s.cat, date: s.due, status: "pending", due: s.due, rec: null };
    setTxs((p) => [tx, ...p]);
    insertTx(tx, "Não foi possível agendar o lançamento.");
    notify("Lançamento agendado");
  };
  const settle = (t: Tx) => {
    const nt: Tx = { ...t, status: "paid", date: today };
    setTxs((p) => p.map((x) => (x.id === t.id ? nt : x)));
    supabase.from("transactions").update({ status: "paid", date: today, paid_at: today }).eq("id", t.id).then(({ error }) => {
      if (error) { setTxs((p) => p.map((x) => (x.id === t.id ? t : x))); notify("Não foi possível concluir."); }
    });
    notify(t.type === "in" ? "Recebimento registrado" : t.date > today ? "Despesa antecipada" : "Pagamento registrado");
  };
  const openEdit = (t: Tx) => { setEditing(t); setModalOpenRaw(true); };
  const update = (id: string, f: NewTx) => {
    const old = txs.find((x) => x.id === id);
    const value = parseFloat(f.value.replace(",", "."));
    if (!old || !f.desc.trim() || !(value > 0)) return false;
    const nt: Tx = { ...old, desc: f.desc.trim(), value, type: f.type, cat: f.cat };
    setTxs((p) => p.map((x) => (x.id === id ? nt : x)));
    supabase.from("transactions").update({ description: nt.desc, amount: nt.value, type: nt.type, category: nt.cat }).eq("id", id).then(({ error }) => {
      if (error) { setTxs((p) => p.map((x) => (x.id === id ? old : x))); notify("Não foi possível salvar a edição."); }
    });
    setModalOpen(false); notify("Transação atualizada");
    return true;
  };
  const del = (t: Tx) => {
    setTxs((p) => p.filter((x) => x.id !== t.id));
    supabase.from("transactions").delete().eq("id", t.id).then(({ error }) => {
      if (error) { setTxs((p) => [t, ...p]); notify("Não foi possível excluir."); }
    });
    notify("Lançamento excluído", () => {
      setTxs((p) => [t, ...p]);
      supabase.from("transactions").insert(toRow(t, userId)).then(({ error }) => { if (error) notify("Não foi possível desfazer."); });
    });
  };

  // ---- recorrências
  const addRecurring = async (r: Omit<Recurring, "id" | "last">) => {
    const rec: Recurring = { ...r, id: uid(), last: null };
    setRecurring((p) => [...p, rec]);
    const { error } = await supabase.from("recurring").insert({ id: rec.id, user_id: userId, description: rec.desc, amount: rec.value, type: rec.type, category: rec.cat, frequency: rec.freq, start_date: rec.start, end_date: rec.end, account_id: null });
    if (error) { setRecurring((p) => p.filter((x) => x.id !== rec.id)); notify("Não foi possível salvar a recorrência."); return; }
    notify("Recorrência criada");
    await runRecurring([rec]);
  };
  const delRecurring = (r: Recurring) => {
    setRecurring((p) => p.filter((x) => x.id !== r.id));
    setTxs((p) => p.filter((x) => !(x.rec === r.id && x.status === "pending")));
    (async () => {
      const a = await supabase.from("transactions").delete().eq("recurring_id", r.id).eq("status", "pending");
      const b = await supabase.from("recurring").delete().eq("id", r.id);
      if (a.error || b.error) notify("Não foi possível excluir a recorrência por completo.");
    })();
    notify("Recorrência e lançamentos futuros excluídos");
  };

  // ---- cartões, compras, faturas e pagamentos (eventos separados)
  const addCard = (name: string, closing: number, due: number) => {
    if (cards.some((c) => c.name.toLowerCase() === name.toLowerCase())) return false;
    const card: Card = { id: uid(), name, closing, due };
    setCards((p) => [...p, card]);
    supabase.from("cards").insert({ id: card.id, user_id: userId, name, closing_day: closing, due_day: due }).then(({ error }) => {
      if (error) { setCards((p) => p.filter((x) => x.id !== card.id)); notify("Não foi possível criar o cartão."); }
    });
    notify("Cartão criado");
    return true;
  };
  const delCard = (c: Card) => {
    if (payments.some((p) => p.card === c.id)) { notify("Este cartão tem pagamentos de fatura e não pode ser excluído."); return; }
    const snap = { purchases, installments };
    setCards((p) => p.filter((x) => x.id !== c.id)); setPurchases((p) => p.filter((x) => x.card !== c.id)); setInstallments((p) => p.filter((x) => x.card !== c.id));
    supabase.from("cards").delete().eq("id", c.id).then(({ error }) => {
      if (error) { setCards((p) => [...p, c]); setPurchases(snap.purchases); setInstallments(snap.installments); notify("Não foi possível excluir o cartão."); }
    });
    notify("Cartão e compras excluídos");
  };
  const addPurchase = (f: NewPurchase) => {
    const card = cards.find((c) => c.id === f.card);
    if (!card || !f.desc.trim() || !(f.total > 0) || !Number.isInteger(f.n) || f.n < 1 || f.n > 48 || !f.date) return false;
    const p: Purchase = { id: uid(), card: card.id, desc: f.desc.trim(), cat: f.cat, total: round2(f.total), n: f.n, date: f.date };
    const ins = makeInstallments(p, card, uid);
    setPurchases((x) => [p, ...x]); setInstallments((x) => [...x, ...ins]);
    (async () => {
      const a = await supabase.from("card_purchases").insert({ id: p.id, user_id: userId, card_id: card.id, description: p.desc, category: p.cat, total: p.total, installments: p.n, purchase_date: p.date });
      const b = a.error ? a : await supabase.from("card_installments").insert(ins.map((i) => ({ id: i.id, user_id: userId, purchase_id: p.id, card_id: card.id, number: i.num, amount: i.amount, invoice_month: i.month })));
      if (b.error) {
        if (!a.error) await supabase.from("card_purchases").delete().eq("id", p.id);
        setPurchases((x) => x.filter((y) => y.id !== p.id)); setInstallments((x) => x.filter((y) => y.purchase !== p.id));
        notify("Não foi possível registrar a compra.");
      }
    })();
    notify(p.n > 1 ? `Compra em ${p.n}x registrada` : "Compra registrada");
    return true;
  };
  const delPurchase = (p: Purchase) => {
    const mine = installments.filter((i) => i.purchase === p.id);
    if (payments.some((x) => x.card === p.card && mine.some((i) => i.month === x.month))) { notify("A compra está em uma fatura com pagamento e não pode ser excluída."); return; }
    setPurchases((x) => x.filter((y) => y.id !== p.id)); setInstallments((x) => x.filter((y) => y.purchase !== p.id));
    supabase.from("card_purchases").delete().eq("id", p.id).then(({ error }) => {
      if (error) { setPurchases((x) => [p, ...x]); setInstallments((x) => [...x, ...mine]); notify("Não foi possível excluir a compra."); }
    });
    notify("Compra excluída");
  };
  const payInvoice = (inv: Invoice, amount: number) => {
    if (!canPay(inv, amount)) return false;
    const pay: Payment = { id: uid(), card: inv.card.id, month: inv.month, amount: round2(amount), date: today };
    setPayments((x) => [...x, pay]);
    supabase.from("card_payments").insert({ id: pay.id, user_id: userId, card_id: pay.card, invoice_month: pay.month, amount: pay.amount, paid_at: today }).then(({ error }) => {
      if (error) { setPayments((x) => x.filter((y) => y.id !== pay.id)); notify("Não foi possível registrar o pagamento."); }
    });
    notify(pay.amount >= inv.remaining - 0.001 ? "Fatura quitada" : "Pagamento parcial registrado");
    return true;
  };
  const delPayment = (p: Payment) => {
    setPayments((x) => x.filter((y) => y.id !== p.id));
    supabase.from("card_payments").delete().eq("id", p.id).then(({ error }) => {
      if (error) { setPayments((x) => [...x, p]); notify("Não foi possível desfazer o pagamento."); }
    });
    notify("Pagamento desfeito");
  };

  // ---- metas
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

  // ---- orçamentos
  const outCats = Array.from(new Set([...OUT, ...Object.keys(saved)]));
  const addBudget = (name: string, limit: number) => {
    if (Object.keys(saved).some((c) => c.toLowerCase() === name.toLowerCase())) return false;
    const taken = Object.values(CATS);
    const color = CATS[name] ? null : PALETTE.find((c) => !taken.includes(c)) ?? "#a3a9c2";
    if (color) CATS[name] = color;
    setSaved((b) => ({ ...b, [name]: limit }));
    supabase.from("budgets").insert({ user_id: userId, category: name, monthly_limit: limit, color }).then(({ error }) => {
      if (error) { setSaved((b) => { const n = { ...b }; delete n[name]; return n; }); notify("Não foi possível criar o orçamento."); }
    });
    notify("Orçamento criado");
    return true;
  };
  const delBudget = (cat: string) => {
    const old = saved[cat];
    setSaved((b) => { const n = { ...b }; delete n[cat]; return n; });
    supabase.from("budgets").delete().eq("category", cat).then(({ error }) => {
      if (error) { setSaved((b) => ({ ...b, [cat]: old })); notify("Não foi possível excluir o orçamento."); }
    });
    notify("Orçamento excluído");
  };
  const setBudget = (cat: string, v: number) => {
    setSaved((b) => ({ ...b, [cat]: v }));
    supabase.from("budgets").upsert({ user_id: userId, category: cat, monthly_limit: v }, { onConflict: "user_id,category" }).then(({ error }) => {
      if (error) notify("Não foi possível salvar o limite.");
    });
  };

  return (
    <FinanceCtx.Provider value={{ month, setMonth, ready, list, income: sum("in"), expense: sum("out"), byCat, budgets: saved, setBudget, outCats, addBudget, delBudget, del, add, notify, editing, openEdit, update, prev, total, projected, all: realized, scheduled, addScheduled, settle, goals, addGoal, delGoal, contribute, recurring, addRecurring, delRecurring, cards, purchases, invoices, payments, addCard, delCard, addPurchase, delPurchase, payInvoice, delPayment, toast, setToast, modalOpen, setModalOpen }}>
      {children}
    </FinanceCtx.Provider>
  );
}
