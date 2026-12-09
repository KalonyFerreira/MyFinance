import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { NAV } from "./nav";
import { Sidebar } from "./Sidebar";
import { BottomBar } from "./BottomBar";
import { Drawer } from "./Drawer";
import { NewTxModal } from "../NewTxModal";
import { Toaster } from "../Toaster";
import { Pills } from "../ui/Pills";
import { Sk } from "../ui/Feedback";
import { MONTHS } from "../../lib/constants";
import { useFinance } from "../../lib/finance-context";

export function Layout() {
  const { pathname } = useLocation();
  const { ready, modalOpen, setModalOpen, month, setMonth } = useFinance();
  const [drawer, setDrawer] = useState(false);
  const title = NAV.flatMap((g) => g.items).find((i) => (i.to === "/" ? pathname === "/" : pathname.startsWith(i.to)))?.label ?? "MyFinance";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (e.key === "Escape") setModalOpen(false);
      if (e.key.toLowerCase() === "n" && !modalOpen && !["INPUT", "TEXTAREA"].includes(tag)) { e.preventDefault(); setModalOpen(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen, setModalOpen]);

  return (
    <div className="flex h-dvh lg:gap-4 lg:p-4">
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-y-auto px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[calc(6.5rem+env(safe-area-inset-bottom))] lg:px-0 lg:pt-0 lg:pr-1 lg:pb-0">
        <header className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <motion.h1 key={title} initial={{ opacity: 0, y: 8, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.3 }} className="text-2xl font-semibold">{title}</motion.h1>
          <div className="flex items-center gap-4">
            <Pills items={MONTHS} value={month} onChange={setMonth} id="month" />
            <button onClick={() => setModalOpen(true)} className="hidden rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-[#0b1020] transition hover:brightness-110 active:scale-95 lg:block">Nova transação</button>
          </div>
        </header>
        {!ready ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3"><Sk c="h-32" /><Sk c="h-32" /><Sk c="h-32" /><Sk c="h-80 md:col-span-3" /></div>
        ) : (
          <motion.div key={pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}><Outlet /></motion.div>
        )}
      </main>
      <BottomBar onMenu={() => setDrawer(true)} />
      <Drawer open={drawer} onClose={() => setDrawer(false)} />
      <button onClick={() => setModalOpen(true)} aria-label="Nova transação" className="fixed right-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-30 grid h-14 w-14 place-items-center rounded-full bg-[var(--accent)] text-[#0b1020] shadow-xl transition active:scale-90 lg:hidden"><Plus size={24} /></button>
      <NewTxModal />
      <Toaster />
    </div>
  );
}
