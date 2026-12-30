import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { AuthCtx } from "./auth-context";
import type { AuthResult, Provider } from "./auth-context";
import { supabase } from "./supabase";
import { LEGAL_VERSION } from "./legal";
import { passwordIssues } from "./password";

const tr = (m: string) =>
  /invalid login/i.test(m) ? "E-mail ou senha incorretos."
  : /already registered/i.test(m) ? "Este e-mail já tem uma conta."
  : /at least|weak password/i.test(m) ? "Escolha uma senha mais forte."
  : /valid email|invalid format/i.test(m) ? "Informe um e-mail válido."
  : /not confirmed/i.test(m) ? "Confirme seu e-mail antes de entrar."
  : /different from the old/i.test(m) ? "Use uma senha diferente da anterior."
  : /rate limit|too many|seconds/i.test(m) ? "Muitas tentativas. Aguarde alguns minutos e tente de novo."
  : "Não foi possível concluir. Tente novamente.";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [recovering, setRecovering] = useState(() => window.location.hash.includes("type=recovery"));
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setUser(data.session?.user ?? null); setLoading(false); });
    const { data } = supabase.auth.onAuthStateChange((e, s) => { if (e === "PASSWORD_RECOVERY") setRecovering(true); setUser(s?.user ?? null); });
    return () => data.subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string): Promise<AuthResult> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? { error: tr(error.message) } : {};
  };
  // O aceite dos Termos e da Política é exigido na tela e registrado (versão e data) na conta
  const signUp = async (email: string, password: string): Promise<AuthResult> => {
    const issues = passwordIssues(password);
    if (issues.length) return { error: `A senha precisa ter ${issues.join(", ")}.` };
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { consent: { version: LEGAL_VERSION, at: new Date().toISOString() } } } });
    if (error) return { error: tr(error.message) };
    return data.session ? {} : { info: "Conta criada! Confirme o e-mail e depois entre." };
  };
  const signInWithProvider = async (provider: Provider): Promise<AuthResult> => {
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.origin } });
    return error ? { error: /not enabled|unsupported provider/i.test(error.message) ? "Este tipo de login ainda não está ativado." : "Não foi possível iniciar o login. Tente novamente." } : {};
  };
  // Resposta sempre igual, exista ou não a conta (não revela quem tem cadastro)
  const resetPassword = async (email: string): Promise<AuthResult> => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
    return error && /rate limit|too many|seconds/i.test(error.message) ? { error: tr(error.message) } : { info: "Se esse e-mail tiver conta, enviamos um link para criar uma nova senha. O link expira em pouco tempo e vale uma vez." };
  };
  // Nova senha: política mínima e encerramento das outras sessões (quem tinha acesso perde)
  const updatePassword = async (password: string): Promise<AuthResult> => {
    const issues = passwordIssues(password);
    if (issues.length) return { error: `A senha precisa ter ${issues.join(", ")}.` };
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { error: tr(error.message) };
    await supabase.auth.signOut({ scope: "others" });
    history.replaceState(null, "", window.location.pathname);
    setRecovering(false);
    return {};
  };
  // Troca de senha logado: exige a senha atual (reautenticação)
  const changePassword = async (current: string, next: string): Promise<AuthResult> => {
    if (!user?.email) return { error: "Sessão inválida. Entre novamente." };
    const re = await supabase.auth.signInWithPassword({ email: user.email, password: current });
    if (re.error) return { error: "A senha atual está incorreta." };
    return updatePassword(next);
  };
  const signOut = async () => { await supabase.auth.signOut(); };
  return <AuthCtx.Provider value={{ user, loading, signIn, signUp, signInWithProvider, signOut, recovering, resetPassword, updatePassword, changePassword }}>{children}</AuthCtx.Provider>;
}
