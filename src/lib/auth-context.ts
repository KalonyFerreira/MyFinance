import { createContext, useContext } from "react";
import type { User } from "@supabase/supabase-js";

export type AuthResult = { error?: string; info?: string };
export type Auth = {
  user: User | null; loading: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  recovering: boolean;
  resetPassword: (email: string) => Promise<AuthResult>;
  updatePassword: (password: string) => Promise<AuthResult>;
};
export const AuthCtx = createContext<Auth | null>(null);
export function useAuth() {
  const c = useContext(AuthCtx);
  if (!c) throw new Error("useAuth precisa estar dentro de AuthProvider");
  return c;
}
