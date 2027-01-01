/** Animação da troca de tema: o novo tema se espalha em círculo a partir do controle acionado.
 *  Tudo o que é visual na transição fica aqui (e nas regras .theme-reveal / .theme-anim do index.css),
 *  para ser trocado por outra referência sem mexer na lógica de tema. */
const DURATION = 700;
const EASING = "cubic-bezier(0.65, 0, 0.35, 1)";
type Transition = { ready: Promise<void>; finished: Promise<void> };
let running = 0;

/** Centro do elemento em foco (o botão clicado ou acionado pelo teclado); sem foco, o canto superior direito */
function origin() {
  const el = document.activeElement;
  if (!el || el === document.body) return { x: window.innerWidth, y: 0 };
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

export function themeTransition(update: () => void) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return update();
  const root = document.documentElement;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => Transition };
  if (!doc.startViewTransition) {
    // navegadores sem View Transitions: as cores mudam gradualmente por CSS
    root.classList.add("theme-anim");
    update();
    setTimeout(() => root.classList.remove("theme-anim"), 500);
    return;
  }
  const { x, y } = origin();
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  running++;
  root.classList.add("theme-reveal");
  const t = doc.startViewTransition(update);
  t.ready
    .then(() => { root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] }, { duration: DURATION, easing: EASING, pseudoElement: "::view-transition-new(root)" }); })
    .catch(() => {}); // transição interrompida por outra: o tema já foi aplicado
  t.finished.finally(() => { if (--running === 0) root.classList.remove("theme-reveal"); });
}
