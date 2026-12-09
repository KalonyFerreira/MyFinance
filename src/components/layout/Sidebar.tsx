import { motion } from "framer-motion";
import { ChevronsLeft, LogOut } from "lucide-react";
import { useAuth } from "../../lib/auth-context";
import { NAV } from "./nav";
import { NavItem } from "./NavItem";
import { EASE } from "../../lib/constants";
import { useStored } from "../../lib/useStored";

export function Sidebar() {
  const [collapsed, setCollapsed] = useStored("myfinance:sidebar", false);
  const { signOut } = useAuth();
  const prefs = NAV[NAV.length - 1];
  return (
    <motion.aside initial={false} animate={{ width: collapsed ? 84 : 264 }} transition={{ duration: 0.35, ease: EASE }} className="glass hidden shrink-0 flex-col rounded-3xl p-3 lg:flex">
      <div className={`mb-6 flex items-center gap-3 px-2 pt-2 ${collapsed ? "justify-center" : ""}`}>
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#7aa7ff] to-[#5fd0e0] font-bold text-[#0b1020]">M</div>
        {!collapsed && <span className="text-lg font-semibold">MyFinance</span>}
      </div>
      <nav className={`flex-1 space-y-4 ${collapsed ? "" : "overflow-y-auto"}`}>
        {NAV.slice(0, -1).map((g) => (
          <div key={g.group}>
            {!collapsed && <p className="mb-1 px-3 text-xs text-[var(--muted)]">{g.group}</p>}
            <div className="space-y-0.5">{g.items.map((i) => <NavItem key={i.to} item={i} collapsed={collapsed} layoutId="sb" />)}</div>
          </div>
        ))}
      </nav>
      <div className="mt-2 space-y-0.5 border-t border-[var(--line)] pt-2">
        {prefs.items.map((i) => <NavItem key={i.to} item={i} collapsed={collapsed} layoutId="sb" />)}
        <button onClick={signOut} aria-label="Sair" className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--muted)] transition-colors hover:text-[var(--text)] ${collapsed ? "justify-center" : ""}`}>
          <LogOut size={19} strokeWidth={1.8} />{!collapsed && <span>Sair</span>}
        </button>
        <button onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--muted)] transition-colors hover:text-[var(--text)] ${collapsed ? "justify-center" : ""}`}>
          <motion.span animate={{ rotate: collapsed ? 180 : 0 }}><ChevronsLeft size={19} strokeWidth={1.8} /></motion.span>
          {!collapsed && <span>Recolher</span>}
        </button>
      </div>
    </motion.aside>
  );
}
