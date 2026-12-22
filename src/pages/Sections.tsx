import { useState } from "react";
import { useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { Pills } from "../components/ui/Pills";
import Budgets from "./Budgets";
import Goals from "./Goals";
import Bills from "./Bills";
import Recurring from "./Recurring";
import Reports from "./Reports";
import Invoices from "./Invoices";
import Cards from "./Cards";
import Insights from "./Insights";

function Tabbed({ id, tabs }: { id: string; tabs: [string, ReactNode][] }) {
  const loc = useLocation();
  const [i, setI] = useState(String((loc.state as { tab?: number } | null)?.tab ?? 0));
  return (
    <div className="space-y-4">
      <div className="overflow-x-auto"><Pills items={tabs.map(([l], j): [string, string] => [String(j), l])} value={i} onChange={setI} id={id} /></div>
      {tabs[Number(i)][1]}
    </div>
  );
}
export function Planning() { return <Tabbed id="t-plan" tabs={[["Orçamentos", <Budgets />], ["Metas", <Goals />]]} />; }
export function Payments() { return <Tabbed id="t-pay" tabs={[["Pendentes", <Bills />], ["Faturas", <Invoices />], ["Cartões", <Cards />], ["Recorrências", <Recurring />]]} />; }
export function Analytics() { return <Tabbed id="t-analytics" tabs={[["Relatórios", <Reports />], ["Insights", <Insights />]]} />; }
