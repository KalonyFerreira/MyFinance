import { useSyncExternalStore } from "react";
import { applyTheme } from "./theme";
import type { Theme } from "./theme";
import { supabase } from "./supabase";

const subscribe = (onChange: () => void) => {
  const o = new MutationObserver(onChange);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => o.disconnect();
};
/** Tema que está de fato na tela (já resolvido quando a preferência é "sistema") */
export const useActiveTheme = () => useSyncExternalStore(subscribe, () => (document.documentElement.dataset.theme === "light" ? "light" : "dark"));

let save: ReturnType<typeof setTimeout>;
/** Aplica com animação e salva na conta. Em cliques seguidos, só a última escolha é gravada. */
export function chooseTheme(t: Theme) {
  applyTheme(t, true);
  clearTimeout(save);
  save = setTimeout(() => void supabase.auth.updateUser({ data: { theme: t } }), 600);
}
