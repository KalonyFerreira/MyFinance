import { useLocation } from "react-router-dom";
import { NAV } from "../components/layout/nav";

export default function Placeholder() {
  const { pathname } = useLocation();
  const item = NAV.flatMap((g) => g.items).find((i) => i.to === pathname);
  const Icon = item?.icon;
  return (
    <div className="card grid place-items-center gap-3 px-6 py-20 text-center">
      {Icon && <Icon size={36} strokeWidth={1.5} className="text-[var(--accent)]" />}
      <h2 className="text-lg font-semibold">{item?.label}</h2>
      <p className="max-w-sm text-sm text-[var(--muted)]">Este módulo já está no menu e será construído na {item?.soon}.</p>
    </div>
  );
}
