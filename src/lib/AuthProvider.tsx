import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { AuthCtx } from "./auth-context";
import type { AuthResult } from "./auth-context";
import { supabase } from "./supabase";

const tr = (m: string) =>
  /invalid login/i.test(m) ? "E-mail ou senha incorretos."
  : /already registered/i.test(m) ? "Este e-mail já tem uma conta."
  : /at least 6/i.test(m) ? "A senha precisa ter pelo menos 6 caracteres."
  : /valid email|invalid format/i.test(m) ? "Informe um e-mail válido."
  : /not confirmed/i.test(m) ? "Confirme seu e-mail antes de entrar."
  : /different from the old/i.test(m) ? "Use uma senha diferente da anterior."
  : /rate limit|too many/i.test(m) ? "Muitas tentativas. Aguarde alguns minutos e tente de novo."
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
  const signUp = async (email: string, password: string): Promise<AuthResult> => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { error: tr(error.message) };
    return data.session ? {} : { info: "Conta criada! Confirme o e-mail e depois entre." };
  };
  const resetPassword = async (email: string): Promise<AuthResult> => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
    return error ? { error: tr(error.message) } : { info: "Se esse e-mail tiver conta, enviamos um link para criar uma nova senha." };
  };
  const updatePassword = async (password: string): Promise<AuthResult> => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { error: tr(error.message) };
    history.replaceState(null, "", window.location.pathname);
    setRecovering(false);
    return {};
  };
  const signOut = async () => { await supabase.auth.signOut(); };
  return <AuthCtx.Provider value={{ user, loading, signIn, signUp, signOut, recovering, resetPassword, updatePassword }}>{children}</AuthCtx.Provider>;
}
