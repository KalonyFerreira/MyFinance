import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight, Code2, User } from "lucide-react";
import logoMark from "../assets/logo-mark.png";
import pkg from "../../package.json";
import { EASE } from "../lib/constants";
import { PROFILE_URL, REPO_URL } from "../lib/links";

const rise = (i: number) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay: i * 0.08, ease: EASE } });
const STACK = ["React", "TypeScript", "Vite", "Tailwind CSS", "Framer Motion", "Supabase", "PostgreSQL", "Vercel"];
const LINKS = [
  { icon: Code2, title: "Repositório do MyFinance", text: "Código-fonte, tecnologias e a evolução do projeto.", cta: "Conhecer o projeto", href: REPO_URL },
  { icon: User, title: "Meu perfil no GitHub", text: "Trajetória, conhecimentos e projetos em desenvolvimento de software.", cta: "Conhecer o desenvolvedor", href: PROFILE_URL },
];

export default function About() {
  return (
    <div className="mx-auto grid max-w-5xl gap-4 pb-4 lg:grid-cols-5">
      <motion.section {...rise(0)} className="card flex flex-col items-center gap-3 p-7 text-center lg:col-span-2 lg:self-start">
        <img src={logoMark} alt="" className="h-20 w-20 object-contain" />
        <h2 className="text-3xl font-semibold tracking-tight">My<span className="text-[var(--accent)]">Finance</span></h2>
        <p className="text-sm font-medium text-[var(--muted)]">Controle financeiro pessoal</p>
        <p className="max-w-xs text-sm leading-relaxed text-[var(--muted)]">Uma maneira mais simples e organizada de acompanhar suas finanças, controlar seus gastos e planejar seus objetivos.</p>
        <div className="flex flex-wrap justify-center gap-1.5 pt-1">{STACK.map((s) => <span key={s} className="whitespace-nowrap rounded-full border border-[var(--line)] bg-white/5 px-2.5 py-1 text-xs text-[var(--muted)]">{s}</span>)}</div>
        <span className="mt-1 rounded-full bg-white/5 px-3 py-1 text-xs text-[var(--muted)]">Versão {pkg.version}</span>
      </motion.section>

      <div className="space-y-4 lg:col-span-3">
        <motion.section {...rise(1)} className="card flex items-center gap-5 p-6">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#45aeff]/30 to-[#3ddc97]/20 text-xl font-semibold">KF</div>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-widest text-[var(--muted)]">Desenvolvido por</p>
            <h3 className="mt-0.5 text-xl font-semibold">Kalony Ferreira</h3>
            <p className="text-sm text-[var(--muted)]">Estudante de Ciência da Computação — UNICSUL</p>
            <p className="mt-2 text-sm text-[var(--muted)]">Projeto pessoal, da ideia à publicação.</p>
          </div>
        </motion.section>

        <motion.section {...rise(2)} className="space-y-3">
          <div><h3 className="text-lg font-semibold">Explore mais</h3><p className="mt-1 text-sm text-[var(--muted)]">Quer ver o que existe por trás do MyFinance? Conheça o projeto e quem o criou.</p></div>
          <div className="grid gap-3 xl:grid-cols-2">
            {LINKS.map(({ icon: Icon, title, text, cta, href }) => (
              <a key={title} href={href} target="_blank" rel="noopener noreferrer" className="card group flex flex-col gap-2.5 p-5 transition hover:bg-white/[0.07]">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/5 text-[var(--accent)]"><Icon size={18} /></span>
                <p className="font-medium">{title}</p>
                <p className="flex-1 text-sm leading-relaxed text-[var(--muted)]">{text}</p>
                <span className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)]">{cta}<ArrowUpRight size={16} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
              </a>
            ))}
          </div>
        </motion.section>
      </div>

      <motion.footer {...rise(3)} className="pt-2 text-center text-xs text-[var(--muted)] lg:col-span-5">Projeto independente · © 2026 Kalony Ferreira · MyFinance · Versão {pkg.version} · <Link to="/termos" className="hover:underline">Termos</Link> · <Link to="/privacidade" className="hover:underline">Privacidade</Link></motion.footer>
    </div>
  );
}
