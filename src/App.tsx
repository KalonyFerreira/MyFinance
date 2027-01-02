import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { applyTheme } from "./lib/theme";
import type { Theme } from "./lib/theme";
import { FinanceProvider } from "./lib/FinanceProvider";
import { useAuth } from "./lib/auth-context";
import { envOk } from "./lib/supabase";
import { Logo } from "./components/Logo";
import { Layout } from "./components/layout/Layout";
import Login from "./pages/Login";
import NewPassword from "./pages/NewPassword";
import Onboarding from "./pages/Onboarding";
import Overview from "./pages/Overview";
import Transactions from "./pages/Transactions";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import About from "./pages/About";
import Admin from "./pages/Admin";
import Legal from "./pages/Legal";
import { Analytics, Payments, Planning } from "./pages/Sections";

// rotas antigas continuam funcionando (favoritos, links)
const REDIRECTS: [string, string][] = [["contas", "/"], ["agenda", "/pagamentos"], ["orcamentos", "/planejamento"], ["metas", "/planejamento"], ["vencimentos", "/pagamentos"], ["recorrentes", "/pagamentos"], ["relatorios", "/analises"], ["insights", "/analises"]];

export default function App() {
  const { user, loading, recovering } = useAuth();
  const { pathname } = useLocation();
  const [offering, setOffering] = useState(false); // mantém o cadastro aberto na etapa de instalar o app
  const savedTheme = user?.user_metadata?.theme as Theme | undefined;
  useEffect(() => { if (savedTheme) applyTheme(savedTheme); }, [savedTheme]);
  if (pathname === "/privacidade" || pathname === "/termos") return <Legal kind={pathname.slice(1) as "privacidade" | "termos"} />;
  if (!envOk) return (
    <div className="grid min-h-dvh place-items-center p-4"><div className="glass max-w-md rounded-3xl p-7 text-sm leading-relaxed">
      <h1 className="mb-2 text-lg font-semibold">Falta configurar o Supabase</h1>
      Crie o arquivo <code>.env.local</code> na raiz do projeto com <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> e reinicie o <code>npm run dev</code>.
    </div></div>
  );
  if (loading) return <div className="grid min-h-dvh place-items-center"><div className="flex animate-pulse items-center gap-3"><Logo size={48} /></div></div>;
  if (recovering) return <NewPassword />;
  if (!user) return <Login />;
  if (!user.user_metadata?.onboarded || offering) return <Onboarding onOffer={setOffering} />;
  return (
    <FinanceProvider key={user.id} userId={user.id}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Overview />} />
          <Route path="transacoes" element={<Transactions />} />
          <Route path="pagamentos" element={<Payments />} />
          <Route path="planejamento" element={<Planning />} />
          <Route path="analises" element={<Analytics />} />
          <Route path="configuracoes" element={<Settings />} />
          <Route path="perfil" element={<Profile />} />
          <Route path="sobre" element={<About />} />
          <Route path="admin" element={<Admin />} />
          {REDIRECTS.map(([p, to]) => <Route key={p} path={p} element={<Navigate to={to} replace />} />)}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </FinanceProvider>
  );
}
