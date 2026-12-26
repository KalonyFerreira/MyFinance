import { Suspense, lazy, useState } from "react";
import { useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { Pills } from "../components/ui/Pills";
import { ScrollRow } from "../components/ui/ScrollRow";
import { usePrefs } from "../lib/prefs";
import Budgets from "./Budgets";
import Goals from "./Goals";
import Bills from "./Bills";
import Recurring from "./Recurring";
import { Sk } from "../components/ui/Feedback";

const Charts = lazy(() => import("./Charts"));
import Invoices from "./Invoices";
import Cards from "./Cards";
import Insights from "./Insights";

function Tabbed({ id, tabs, initial = 0 }: { id: string; tabs: [string, ReactNode][]; initial?: number }) {
  const loc = useLocation();
  const [i, setI] = useState(String((loc.state as { tab?: number } | null)?.tab ?? initial));
  return (
    <div className="space-y-4">
      <ScrollRow><Pills items={tabs.map(([l], j): [string, string] => [String(j), l])} value={i} onChange={setI} id={id} /></ScrollRow>
      {tabs[Number(i)][1]}
    </div>
  );
}
export function Planning() { return <Tabbed id="t-plan" tabs={[["Orçamentos", <Budgets />], ["Metas", <Goals />]]} />; }
export function Payments() {
  const { paymentsTab } = usePrefs();
  return <Tabbed id="t-pay" initial={paymentsTab} tabs={[["Pendentes", <Bills />], ["Faturas", <Invoices />], ["Cartões", <Cards />], ["Recorrências", <Recurring />]]} />;
}
export function Analytics() { return <Tabbed id="t-analytics" tabs={[["Gráficos", <Suspense fallback={<Sk c="h-64" />}><Charts /></Suspense>], ["Insights", <Insights />]]} />; }
