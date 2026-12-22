import { motion } from "framer-motion";
import logoMark from "../assets/logo-mark.png";
import { ArrowUpRight, Code2, User } from "lucide-react";
import pkg from "../../package.json";
import { EASE } from "../lib/constants";
import { PROFILE_URL, REPO_URL } from "../lib/links";

const rise = (i: number) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay: i * 0.08, ease: EASE } });

const LINKS = [
  { icon: Code2, title: "Repositório do MyFinance", text: "Conheça o projeto completo, explore seu código-fonte, tecnologias utilizadas e acompanhe sua evolução.", cta: "Conhecer o projeto", href: REPO_URL },
  { icon: User, title: "Meu perfil no GitHub", text: "Conheça minha trajetória na tecnologia, meus conhecimentos, projetos e experiências no desenvolvimento de software.", cta: "Conhecer o desenvolvedor", href: PROFILE_URL },
];

export default function About() {
  return (
    <div className="mx-auto max-w-4xl space-y-4 pb-4">
      <motion.section {...rise(0)} className="card flex flex-col items-center gap-3 p-8 text-center">
        <img src={logoMark} alt="" className="h-20 w-20 object-contain" />
        <h2 className="text-3xl font-semibold tracking-tight">My<span className="text-[var(--accent)]">Finance</span></h2>
        <p className="text-sm font-medium text-[var(--muted)]">Controle financeiro pessoal</p>
        <p className="max-w-lg text-sm leading-relaxed text-[var(--muted)]">Uma maneira mais simples e organizada de acompanhar suas finanças, controlar seus gastos e planejar seus objetivos.</p>
        <span className="mt-1 rounded-full border border-[var(--line)] bg-white/5 px-3 py-1 text-xs text-[var(--muted)]">Versão {pkg.version}</span>
      </motion.section>

      <motion.section {...rise(1)} className="card flex flex-col items-center gap-5 p-7 text-center sm:flex-row sm:text-left">
        <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#45aeff]/30 to-[#3ddc97]/20 text-2xl font-semibold">KF</div>
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--muted)]">Desenvolvido por</p>
          <h3 className="mt-1 text-xl font-semibold">Kalony Ferreira</h3>
          <p className="text-sm text-[var(--muted)]">Estudante de Ciência da Computação — UNICSUL</p>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">O MyFinance é um projeto pessoal idealizado e desenvolvido por mim, desde sua concepção até a implementação.</p>
        </div>
      </motion.section>

      <motion.section {...rise(2)} className="space-y-3 pt-2">
        <div><h3 className="text-lg font-semibold">Explore mais</h3><p className="mt-1 max-w-2xl text-sm text-[var(--muted)]">Quer conhecer melhor o que existe por trás do MyFinance? Explore o projeto e conheça também o desenvolvedor responsável por sua criação.</p></div>
        <div className="grid gap-4 md:grid-cols-2">
          {LINKS.map(({ icon: Icon, title, text, cta, href }) => (
            <a key={title} href={href} target="_blank" rel="noopener noreferrer" className="card group flex flex-col gap-3 p-6 transition hover:bg-white/[0.07]">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-[var(--accent)]"><Icon size={20} /></span>
              <p className="font-medium">{title}</p>
              <p className="flex-1 text-sm leading-relaxed text-[var(--muted)]">{text}</p>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)]">{cta}<ArrowUpRight size={16} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
            </a>
          ))}
        </div>
      </motion.section>

      <motion.footer {...rise(3)} className="space-y-0.5 pt-4 text-center text-xs text-[var(--muted)]">
        <p>Projeto independente.</p>
        <p>© 2026 Kalony Ferreira.</p>
        <p>MyFinance · Versão {pkg.version}</p>
      </motion.footer>
    </div>
  );
}
