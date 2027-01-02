import { useSyncExternalStore } from "react";

// Instalação como aplicativo (PWA). O navegador avisa uma única vez, logo no carregamento, que aceita instalar:
// por isso este módulo é importado no main.tsx e guarda o aviso até alguém tocar em "Instalar".
type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
export type Platform = "ios" | "android" | "desktop";

const ua = navigator.userAgent;
// o iPad se apresenta como Mac; a tela sensível ao toque o denuncia
export const PLATFORM: Platform = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "ios" : /Android/.test(ua) ? "android" : "desktop";

const standalone = () => window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

let saved: InstallPrompt | null = null;
let state = { installed: standalone(), canPrompt: false };
const listeners = new Set<() => void>();
const set = (next: Partial<typeof state>) => { state = { ...state, ...next }; listeners.forEach((l) => l()); };

window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); saved = e as InstallPrompt; set({ canPrompt: true }); });
window.addEventListener("appinstalled", () => { saved = null; set({ installed: true, canPrompt: false }); });

/** Abre a janela de instalação do navegador. O aviso só vale para um uso. */
export async function promptInstall() {
  const p = saved;
  if (!p) return;
  saved = null;
  await p.prompt();
  const { outcome } = await p.userChoice;
  set({ canPrompt: false, ...(outcome === "accepted" ? { installed: true } : {}) });
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useInstall = () => useSyncExternalStore(subscribe, () => state);

/** Só vale oferecer no cadastro a quem está no celular e ainda usa pelo navegador */
export const shouldOfferInstall = () => PLATFORM !== "desktop" && !state.installed;
