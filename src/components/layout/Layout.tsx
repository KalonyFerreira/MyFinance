import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Info, LayoutGrid, Plus } from "lucide-react";
import { NAV } from "./nav";
import { Sidebar } from "./Sidebar";
import { BottomBar } from "./BottomBar";
import { Drawer } from "./Drawer";
import { Logo } from "../Logo";
import { NewTxModal } from "../NewTxModal";
import { Toaster } from "../Toaster";
import { PeriodPicker } from "../PeriodPicker";
import { Sk } from "../ui/Feedback";
import { useFinance } from "../../lib/finance-context";
import { useAuth } from "../../lib/auth-context";

const MONTH_PAGES = ["/", "/transacoes", "/planejamento", "/analises"];
const INFO: Record<string, string> = {
  "/": "Seu início: o dinheiro disponível agora, a projeção dos próximos 30 dias e o que entra e sai neste mês.",
  "/transacoes": "Tudo o que já aconteceu e o que está por vir. Use os filtros para ver lançamentos realizados, futuros ou ambos.",
  "/pagamentos": "Tudo o que precisa ser pago ou recebido: contas pendentes, faturas de cartão, compras parceladas e recorrências. O saldo só diminui quando você paga.",
  "/planejamento": "Defina limites de gasto por categoria (orçamentos) e acompanhe objetivos com aportes (metas).",
  "/analises": "Gráficos interativos do seu histórico (filtre por período, categoria e tipo) e insights calculados com os seus dados.",
  "/configuracoes": "Tema, backup dos seus dados e opções de segurança da conta.",
  "/perfil": "Seus dados pessoais e a troca de senha.",
};
const at = (path: string, p: string) => (p === "/" ? path === "/" : path.startsWith(p));

export function Layout() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { ready, modalOpen, setModalOpen, month, setMonth, scheduled, invoices } = useFinance();
  const [drawer, setDrawer] = useState(false);
  const key = "/" + (pathname.split("/")[1] ?? "");
  const info = INFO[key];
  const [infoOpen, setInfoOpen] = useState(false);
  useEffect(() => { const k = `myfinance:info:${key}`; setInfoOpen(!localStorage.getItem(k)); localStorage.setItem(k, "1"); }, [key]);
  const title = NAV.flatMap((g) => g.items).find((i) => at(pathname, i.to))?.label ?? "MyFinance";
  const home = pathname === "/";
  const showMonth = MONTH_PAGES.some((p) => at(pathname, p));
  const canAdd = home || pathname.startsWith("/transacoes");
  const full = (user?.user_metadata?.full_name as string | undefined)?.trim() ?? "";
  const first = full.split(" ")[0] || user?.email?.split("@")[0] || "";
  const initials = (full || user?.email || "?").split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join("");
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  const late = scheduled.some((b) => b.date < new Date().toLocaleDateString("sv-SE")) || invoices.some((i) => i.state === "overdue");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (e.key === "Escape") setModalOpen(false);
      if (e.key.toLowerCase() === "n" && canAdd && !modalOpen && !["INPUT", "TEXTAREA"].includes(tag)) { e.preventDefault(); setModalOpen(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen, setModalOpen, canAdd]);

  const avatar = (
    <NavLink to="/perfil" aria-label={late ? "Perfil (há vencimentos atrasados)" : "Perfil"} className="relative grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] bg-gradient-to-br from-[#45aeff]/30 to-[#3ddc97]/20 text-sm font-semibold">
      {initials}
      {late && <i className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[var(--accent)] ring-2 ring-[var(--bg)]" />}
    </NavLink>
  );

  return (
    <div className="flex h-dvh lg:gap-4 lg:p-4">
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-y-auto px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[calc(7rem+env(safe-area-inset-bottom))] lg:px-0 lg:pt-0 lg:pr-1 lg:pb-0">
        <div className="mb-5 flex items-center justify-between lg:hidden">
          <div className="flex items-center gap-2.5"><Logo size={34} /></div>
          <div className="flex items-center gap-2">
            <button onClick={() => setDrawer(true)} aria-label="Abrir menu" className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] bg-white/5 text-[var(--muted)] active:scale-95"><LayoutGrid size={18} /></button>
            {avatar}
          </div>
        </div>
        <header className="mb-5 flex items-start justify-between gap-3 lg:mb-6 lg:items-center">
          <motion.div className="min-w-0" key={title} initial={{ opacity: 0, y: 8, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.3 }}>
            <div className="flex items-center gap-2">
              {home ? (
                <div><h1 className="text-2xl font-semibold tracking-tight lg:text-3xl">Olá, {first}</h1><p className="mt-0.5 text-sm text-[var(--muted)]">{hello}</p></div>
              ) : <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>}
              {info && <button onClick={() => setInfoOpen(!infoOpen)} aria-label="Para que serve esta página?" className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[var(--muted)] hover:bg-white/10 hover:text-[var(--text)]"><Info size={16} /></button>}
            </div>
            <AnimatePresence>{infoOpen && info && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--muted)]">{info}</motion.p>}</AnimatePresence>
          </motion.div>
          <div className="flex shrink-0 items-center gap-3">
            {showMonth && <PeriodPicker value={month} onChange={setMonth} />}
            {canAdd && <button onClick={() => setModalOpen(true)} className="btn-glow hidden items-center gap-2 px-5 py-2.5 text-sm lg:inline-flex"><Plus size={16} />Nova transação</button>}
            <span className="hidden lg:block">{avatar}</span>
          </div>
        </header>
        {!ready ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3"><Sk c="h-32" /><Sk c="h-32" /><Sk c="h-32" /><Sk c="h-80 md:col-span-3" /></div>
        ) : (
          <motion.div key={pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}><Outlet /></motion.div>
        )}
      </main>
      <BottomBar />
      <Drawer open={drawer} onClose={() => setDrawer(false)} />
      <NewTxModal />
      <Toaster />
    </div>
  );
}
