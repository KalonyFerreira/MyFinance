import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { LayoutDashboard, ArrowLeftRight, PieChart, User, Wallet } from "lucide-react";
import { EASE } from "../../lib/constants";

const TABS = [
  { to: "/", label: "Visão geral", icon: LayoutDashboard },
  { to: "/transacoes", label: "Transações", icon: ArrowLeftRight },
  { to: "/contas", label: "Carteiras", icon: Wallet },
  { to: "/orcamentos", label: "Orçamentos", icon: PieChart },
  { to: "/perfil", label: "Perfil", icon: User },
];

export function BottomBar() {
  return (
    <nav className="glass fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 flex rounded-full p-1.5 lg:hidden">
      {TABS.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === "/"} className="relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px]">
          {({ isActive }) => (
            <>
              {isActive && <motion.span layoutId="bb" className="absolute inset-0 rounded-full border border-[var(--accent)]/40 bg-[var(--accent)]/15 shadow-[0_0_20px_-4px_var(--accent)]" transition={{ duration: 0.35, ease: EASE }} />}
              <Icon size={20} strokeWidth={1.7} className={`relative ${isActive ? "text-[var(--accent)]" : "text-[var(--muted)]"}`} />
              <span className={`relative ${isActive ? "text-[var(--accent)]" : "text-[var(--muted)]"}`}>{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
