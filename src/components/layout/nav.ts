import { ArrowLeftRight, BarChart3, CreditCard, Info, LayoutDashboard, Settings, Target, User } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type NavDef = { to: string; label: string; icon: LucideIcon; soon?: string };
export const NAV: { group: string; items: NavDef[] }[] = [
  { group: "Principal", items: [
    { to: "/", label: "Início", icon: LayoutDashboard },
    { to: "/transacoes", label: "Transações", icon: ArrowLeftRight },
    { to: "/pagamentos", label: "Pagamentos", icon: CreditCard },
  ] },
  { group: "Planejar e analisar", items: [
    { to: "/planejamento", label: "Planejamento", icon: Target },
    { to: "/analises", label: "Relatórios", icon: BarChart3 },
  ] },
  { group: "Preferências", items: [
    { to: "/configuracoes", label: "Configurações", icon: Settings },
    { to: "/perfil", label: "Perfil", icon: User },
    { to: "/sobre", label: "Sobre", icon: Info },
  ] },
];
