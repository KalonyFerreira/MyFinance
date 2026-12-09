import { ArrowLeftRight, BarChart3, CalendarClock, LayoutDashboard, PieChart, Repeat, Settings, Sparkles, Target, User, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type NavDef = { to: string; label: string; icon: LucideIcon; soon?: string };
export const NAV: { group: string; items: NavDef[] }[] = [
  { group: "Principal", items: [{ to: "/", label: "Visão geral", icon: LayoutDashboard }] },
  { group: "Finanças", items: [
    { to: "/transacoes", label: "Transações", icon: ArrowLeftRight },
    { to: "/contas", label: "Contas e carteiras", icon: Wallet, soon: "Fase 4" },
    { to: "/vencimentos", label: "Contas e vencimentos", icon: CalendarClock, soon: "Fase 6" },
    { to: "/recorrentes", label: "Recorrências", icon: Repeat, soon: "Fase 6" },
  ] },
  { group: "Planejamento", items: [
    { to: "/orcamentos", label: "Orçamentos", icon: PieChart, soon: "Fase 4" },
    { to: "/metas", label: "Metas", icon: Target },
  ] },
  { group: "Inteligência", items: [
    { to: "/relatorios", label: "Relatórios", icon: BarChart3, soon: "Fase 7" },
    { to: "/insights", label: "Insights", icon: Sparkles, soon: "Fase 7" },
  ] },
  { group: "Preferências", items: [
    { to: "/configuracoes", label: "Configurações", icon: Settings, soon: "Fase 4" },
    { to: "/perfil", label: "Perfil", icon: User, soon: "Fase 3" },
  ] },
];
