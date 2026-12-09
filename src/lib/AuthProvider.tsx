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
  : m;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setUser(data.session?.user ?? null); setLoading(false); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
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
  const signOut = async () => { await supabase.auth.signOut(); };
  return <AuthCtx.Provider value={{ user, loading, signIn, signUp, signOut }}>{children}</AuthCtx.Provider>;
}
