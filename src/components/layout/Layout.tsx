import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { LayoutGrid, Plus } from "lucide-react";
import { NAV } from "./nav";
import { Sidebar } from "./Sidebar";
import { BottomBar } from "./BottomBar";
import { Drawer } from "./Drawer";
import { Logo } from "../Logo";
import { NewTxModal } from "../NewTxModal";
import { Toaster } from "../Toaster";
import { Pills } from "../ui/Pills";
import { Sk } from "../ui/Feedback";
import { MONTHS } from "../../lib/constants";
import { useFinance } from "../../lib/finance-context";
import { useAuth } from "../../lib/auth-context";

const MONTH_PAGES = ["/", "/transacoes", "/orcamentos", "/relatorios", "/insights"];
const at = (path: string, p: string) => (p === "/" ? path === "/" : path.startsWith(p));

export function Layout() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { ready, modalOpen, setModalOpen, month, setMonth, bills } = useFinance();
  const [drawer, setDrawer] = useState(false);
  const title = NAV.flatMap((g) => g.items).find((i) => at(pathname, i.to))?.label ?? "MyFinance";
  const home = pathname === "/";
  const showMonth = MONTH_PAGES.some((p) => at(pathname, p));
  const canAdd = home || pathname.startsWith("/transacoes");
  const full = (user?.user_metadata?.full_name as string | undefined)?.trim() ?? "";
  const first = full.split(" ")[0] || user?.email?.split("@")[0] || "";
  const initials = (full || user?.email || "?").split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join("");
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  const late = bills.some((b) => !b.paid && b.due < new Date().toLocaleDateString("sv-SE"));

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
        <header className="mb-5 flex flex-col gap-4 lg:mb-6 lg:flex-row lg:items-center lg:justify-between">
          <motion.div key={title} initial={{ opacity: 0, y: 8, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.3 }}>
            {home ? (
              <><h1 className="text-2xl font-semibold tracking-tight lg:text-3xl">Olá, {first} 👋</h1><p className="mt-0.5 text-sm text-[var(--muted)]">{hello}, veja seu resumo financeiro</p></>
            ) : <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>}
          </motion.div>
          <div className="flex items-center gap-3">
            {showMonth && <div className="min-w-0 overflow-x-auto"><Pills items={MONTHS} value={month} onChange={setMonth} id="month" /></div>}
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
      {canAdd && <button onClick={() => setModalOpen(true)} aria-label="Nova transação" className="btn-glow fixed right-4 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-30 grid h-14 w-14 place-items-center lg:hidden"><Plus size={24} /></button>}
      <NewTxModal />
      <Toaster />
    </div>
  );
}
