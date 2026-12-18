import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { applyTheme } from "./lib/theme";
import type { Theme } from "./lib/theme";
import { FinanceProvider } from "./lib/FinanceProvider";
import { useAuth } from "./lib/auth-context";
import { envOk } from "./lib/supabase";
import { Sk } from "./components/ui/Feedback";
import Login from "./pages/Login";
import NewPassword from "./pages/NewPassword";
import Reports from "./pages/Reports";
import Profile from "./pages/Profile";
import Onboarding from "./pages/Onboarding";
import Settings from "./pages/Settings";
import Insights from "./pages/Insights";
import { Layout } from "./components/layout/Layout";
import { NAV } from "./components/layout/nav";
import Overview from "./pages/Overview";
import Transactions from "./pages/Transactions";
import Goals from "./pages/Goals";
import Budgets from "./pages/Budgets";
import Accounts from "./pages/Accounts";
import Bills from "./pages/Bills";
import Recurring from "./pages/Recurring";
import Placeholder from "./pages/Placeholder";

export default function App() {
  const { user, loading, recovering } = useAuth();
  const savedTheme = user?.user_metadata?.theme as Theme | undefined;
  useEffect(() => { if (savedTheme) applyTheme(savedTheme); }, [savedTheme]);
  if (!envOk) return (
    <div className="grid min-h-dvh place-items-center p-4"><div className="glass max-w-md rounded-3xl p-7 text-sm leading-relaxed">
      <h1 className="mb-2 text-lg font-semibold">Falta configurar o Supabase</h1>
      Crie o arquivo <code>.env.local</code> na raiz do projeto com <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> e reinicie o <code>npm run dev</code>.
    </div></div>
  );
  if (loading) return <div className="grid min-h-dvh place-items-center"><Sk c="h-12 w-48" /></div>;
  if (recovering) return <NewPassword />;
  if (!user) return <Login />;
  if (!user.user_metadata?.onboarded) return <Onboarding />;
  const soon = NAV.flatMap((g) => g.items).filter((i) => i.soon);
  return (
    <FinanceProvider key={user.id} userId={user.id}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Overview />} />
          <Route path="transacoes" element={<Transactions />} />
          <Route path="perfil" element={<Profile />} />
          <Route path="configuracoes" element={<Settings />} />
          <Route path="relatorios" element={<Reports />} />
          <Route path="insights" element={<Insights />} />
          <Route path="vencimentos" element={<Bills />} />
          <Route path="recorrentes" element={<Recurring />} />
          <Route path="contas" element={<Accounts />} />
          <Route path="orcamentos" element={<Budgets />} />
          <Route path="metas" element={<Goals />} />
          {soon.map((i) => <Route key={i.to} path={i.to.slice(1)} element={<Placeholder />} />)}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </FinanceProvider>
  );
}
