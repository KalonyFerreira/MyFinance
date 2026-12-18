import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import type { NavDef } from "./nav";
import { EASE } from "../../lib/constants";

export function NavItem({ item, collapsed = false, layoutId, onClick }: { item: NavDef; collapsed?: boolean; layoutId: string; onClick?: () => void }) {
  const Icon = item.icon;
  return (
    <NavLink to={item.to} end={item.to === "/"} onClick={onClick} aria-label={item.label} className="group relative block">
      {({ isActive }) => (
        <>
          {isActive && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-xl border border-[var(--accent)]/50 bg-[var(--accent)]/10 shadow-[0_0_22px_-6px_var(--accent)]" transition={{ duration: 0.35, ease: EASE }} />}
          <span className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${collapsed ? "justify-center" : ""} ${isActive ? "text-[var(--text)]" : "text-[var(--muted)] hover:text-[var(--text)]"}`}>
            <Icon size={19} strokeWidth={1.8} className={isActive ? "text-[var(--accent)]" : ""} />
            {!collapsed && <span>{item.label}</span>}
          </span>
          {collapsed && (
            <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg bg-[var(--surface-2)] px-2.5 py-1.5 text-xs opacity-0 shadow-xl transition-opacity group-hover:opacity-100">{item.label}</span>
          )}
        </>
      )}
    </NavLink>
  );
}
