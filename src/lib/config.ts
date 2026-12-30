// Logins sociais disponíveis (precisam estar ativados no Supabase): ex.: VITE_OAUTH_PROVIDERS=google,apple
export const OAUTH = ((import.meta.env.VITE_OAUTH_PROVIDERS as string | undefined) ?? "").split(",").map((s) => s.trim()).filter(Boolean);
