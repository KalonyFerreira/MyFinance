import { useState } from "react";
import type { ReactNode } from "react";
import { Pills } from "../components/ui/Pills";
import Budgets from "./Budgets";
import Goals from "./Goals";
import Bills from "./Bills";
import Recurring from "./Recurring";
import Reports from "./Reports";
import Insights from "./Insights";

function Tabbed({ id, tabs }: { id: string; tabs: [string, ReactNode][] }) {
  const [i, setI] = useState("0");
  return (
    <div className="space-y-4">
      <div className="overflow-x-auto"><Pills items={tabs.map(([l], j): [string, string] => [String(j), l])} value={i} onChange={setI} id={id} /></div>
      {tabs[Number(i)][1]}
    </div>
  );
}
export function Planning() { return <Tabbed id="t-plan" tabs={[["Orçamentos", <Budgets />], ["Metas", <Goals />]]} />; }
export function Agenda() { return <Tabbed id="t-agenda" tabs={[["Vencimentos", <Bills />], ["Recorrências", <Recurring />]]} />; }
export function Analytics() { return <Tabbed id="t-analytics" tabs={[["Relatórios", <Reports />], ["Insights", <Insights />]]} />; }
