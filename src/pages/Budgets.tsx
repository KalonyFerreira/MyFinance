import { motion } from "framer-motion";
import { CATS, EASE, OUT } from "../lib/constants";
import { brl } from "../lib/format";
import { useFinance } from "../lib/finance-context";

export default function Budgets() {
  const { byCat, budgets, setBudget } = useFinance();
  return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {OUT.map((c) => {
                    const spent = byCat[c] || 0, lim = budgets[c] || 100, over = spent > lim;
                    const step = (d: number) => setBudget(c, Math.max(50, (budgets[c] || 100) + d * 50));
                    return (
                      <div key={c} className="card p-5">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-2 font-medium"><i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: CATS[c] }} />{c}</span>
                          <div className="flex items-center gap-2 text-sm">
                            <button onClick={() => step(-1)} aria-label={`Diminuir limite de ${c}`} className="h-7 w-7 rounded-lg bg-white/10 transition hover:bg-white/20 active:scale-90">−</button>
                            <span className="w-24 text-center text-[var(--muted)]">{brl(lim)}</span>
                            <button onClick={() => step(1)} aria-label={`Aumentar limite de ${c}`} className="h-7 w-7 rounded-lg bg-white/10 transition hover:bg-white/20 active:scale-90">+</button>
                          </div>
                        </div>
                        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/10">
                          <motion.div className="h-full rounded-full" initial={false} animate={{ width: `${Math.min(spent / lim, 1) * 100}%`, backgroundColor: over ? "#ff8a8a" : CATS[c] }} transition={{ duration: 0.7, ease: EASE }} />
                        </div>
                        <p className="mt-2 text-xs text-[var(--muted)]">{brl(spent)} gastos · {over ? `passou ${brl(spent - lim)} do limite` : `restam ${brl(lim - spent)}`}</p>
                      </div>
                    );
                  })}
                </div>
  );
}
