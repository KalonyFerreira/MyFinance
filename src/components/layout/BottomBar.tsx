import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeftRight, LayoutDashboard, Menu, PieChart, Target } from "lucide-react";
import { EASE } from "../../lib/constants";

const TABS = [
  { to: "/", label: "Início", icon: LayoutDashboard },
  { to: "/transacoes", label: "Transações", icon: ArrowLeftRight },
  { to: "/orcamentos", label: "Orçamentos", icon: PieChart },
  { to: "/metas", label: "Metas", icon: Target },
];

export function BottomBar({ onMenu }: { onMenu: () => void }) {
  const base = "relative flex flex-1 flex-col items-center gap-0.5 py-1.5 text-[11px]";
  return (
    <nav className="glass fixed inset-x-0 bottom-0 z-30 flex rounded-t-3xl border-x-0 border-b-0 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">
      {TABS.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === "/"} className={base}>
          {({ isActive }) => (
            <>
              {isActive && <motion.span layoutId="bb" className="absolute inset-x-2 inset-y-0 rounded-xl bg-white/10" transition={{ duration: 0.35, ease: EASE }} />}
              <Icon size={21} strokeWidth={1.8} className={`relative ${isActive ? "text-[var(--accent)]" : "text-[var(--muted)]"}`} />
              <span className={`relative ${isActive ? "" : "text-[var(--muted)]"}`}>{label}</span>
            </>
          )}
        </NavLink>
      ))}
      <button onClick={onMenu} className={`${base} text-[var(--muted)] active:scale-95`}><Menu size={21} strokeWidth={1.8} /><span>Menu</span></button>
    </nav>
  );
}
