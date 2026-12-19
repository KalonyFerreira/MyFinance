import { ExternalLink } from "lucide-react";

const STACK = ["React", "TypeScript", "Vite", "Tailwind CSS", "Framer Motion", "Supabase", "PostgreSQL", "Vercel"];

export default function About() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="card flex flex-col items-center gap-5 p-8 text-center">
        <img src="/logo-mark.png" alt="" className="h-20 w-20 object-contain" />
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--muted)]">Criado e desenvolvido por</p>
          <h2 className="mt-1 text-3xl font-semibold tracking-tight">Kalony da Piedade Ferreira</h2>
          <p className="mt-1 text-[var(--muted)]">Desenvolvedor de software · Estudante de Ciência da Computação na UNICSUL</p>
        </div>
        <p className="max-w-xl text-sm leading-relaxed text-[var(--muted)]">O MyFinance é um projeto autoral, idealizado, projetado e desenvolvido por Kalony: da identidade visual e da experiência de uso ao banco de dados e à publicação do aplicativo.</p>
        <a href="https://github.com/KalonyFerreira" target="_blank" rel="noopener noreferrer" className="btn-glow inline-flex items-center gap-2 px-5 py-2.5 text-sm">GitHub <ExternalLink size={14} /></a>
      </div>
      <div className="card space-y-4 p-6">
        <p className="text-sm font-medium">Sobre o projeto</p>
        <p className="text-sm leading-relaxed text-[var(--muted)]">Controle financeiro pessoal que funciona como um único produto no computador e no celular, com contas, orçamentos, metas, agenda de vencimentos, relatórios e análises feitas a partir dos dados reais de cada usuário.</p>
        <div className="flex flex-wrap gap-2">{STACK.map((s) => <span key={s} className="rounded-full border border-[var(--line)] bg-white/5 px-3 py-1 text-xs">{s}</span>)}</div>
        <p className="text-xs text-[var(--muted)]">MyFinance · versão 1.0 · © 2026 Kalony da Piedade Ferreira</p>
      </div>
    </div>
  );
}
