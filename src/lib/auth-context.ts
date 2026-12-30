import { createContext, useContext } from "react";
import type { User } from "@supabase/supabase-js";

export type AuthResult = { error?: string; info?: string };
export type Provider = "google" | "apple";
export type Auth = {
  user: User | null; loading: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string) => Promise<AuthResult>;
  signInWithProvider: (p: Provider) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  recovering: boolean;
  resetPassword: (email: string) => Promise<AuthResult>;
  updatePassword: (password: string) => Promise<AuthResult>;
  changePassword: (current: string, next: string) => Promise<AuthResult>;
};
export const AuthCtx = createContext<Auth | null>(null);
export function useAuth() {
  const c = useContext(AuthCtx);
  if (!c) throw new Error("useAuth precisa estar dentro de AuthProvider");
  return c;
}
/** O papel de administrador só pode ser concedido no servidor (app_metadata), nunca pelo navegador */
export const isAdmin = (u: User | null) => (u?.app_metadata as { role?: string } | undefined)?.role === "admin";
