import { Download, EllipsisVertical, MonitorDown, Share, SquarePlus } from "lucide-react";
import { PLATFORM, promptInstall, useInstall } from "../lib/install";
import type { Platform } from "../lib/install";
import { Check } from "./ui/Feedback";

const STEPS: Record<Platform, { icon: typeof Share; text: React.ReactNode }[]> = {
  ios: [
    { icon: Share, text: <>Toque em <b className="font-medium text-[var(--text)]">Compartilhar</b> no navegador.</> },
    { icon: SquarePlus, text: <>Escolha <b className="font-medium text-[var(--text)]">Adicionar à Tela de Início</b> e confirme.</> },
  ],
  android: [
    { icon: EllipsisVertical, text: <>Abra o <b className="font-medium text-[var(--text)]">menu</b> do navegador.</> },
    { icon: SquarePlus, text: <>Toque em <b className="font-medium text-[var(--text)]">Instalar app</b> ou <b className="font-medium text-[var(--text)]">Adicionar à tela inicial</b>.</> },
  ],
  desktop: [
    { icon: MonitorDown, text: <>No Chrome ou no Edge, clique no ícone de <b className="font-medium text-[var(--text)]">instalar</b> na barra de endereço.</> },
    { icon: Share, text: <>No Safari, abra <b className="font-medium text-[var(--text)]">Arquivo</b> e escolha <b className="font-medium text-[var(--text)]">Adicionar ao Dock</b>.</> },
  ],
};

/** Botão de instalar quando o navegador permite; senão, o passo a passo do aparelho em uso */
export function InstallApp() {
  const { installed, canPrompt } = useInstall();
  if (installed) return <p className="flex items-center gap-2 text-sm"><Check />O MyFinance está instalado neste aparelho.</p>;
  if (canPrompt) return <button type="button" onClick={() => void promptInstall()} className="flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-[var(--accent-ink)] transition hover:brightness-110 active:scale-95"><Download size={16} />Instalar aplicativo</button>;
  return (
    <div className="space-y-2.5">
    <ol className="space-y-2.5">
      {STEPS[PLATFORM].map(({ icon: Icon, text }, i) => (
        <li key={i} className="flex items-center gap-3 text-sm text-[var(--muted)]">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/5 text-[var(--accent)]"><Icon size={18} aria-hidden /></span>
          <span>{text}</span>
        </li>
      ))}
    </ol>
    {PLATFORM === "ios" && <p className="text-xs text-[var(--muted)]">Ao abrir pelo ícone, pode ser preciso entrar de novo.</p>}
    </div>
  );
}
