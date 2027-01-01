import { objectivesPatch, readObjectives } from "../src/lib/objectives.ts";

let fail = 0;
const eq = (a: unknown, b: unknown, name: string) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) fail++; console.log(ok ? "OK  " : "FAIL", name, ok ? "" : JSON.stringify(a)); };

eq(readObjectives(undefined), [], "sem metadados");
eq(readObjectives({ goal: "" }), [], "conta antiga sem objetivo");
eq(readObjectives({ goal: "Economizar dinheiro" }), ["Economizar dinheiro"], "conta antiga com um objetivo");
eq(readObjectives({ goal: "Organizar meus gastos" }), ["Organizar as finanças"], "nome antigo é convertido");
eq(readObjectives({ objectives: ["Sair das dívidas", "Economizar dinheiro"] }), ["Economizar dinheiro", "Sair das dívidas"], "vários, na ordem da lista");
eq(readObjectives({ objectives: [], goal: "Economizar dinheiro" }), [], "lista vazia vale mais que o campo antigo");
eq(readObjectives({ objectives: ["Controlar gastos", "Controlar gastos", "Outra coisa", 3] }), ["Controlar gastos"], "sem repetidos nem valores desconhecidos");
eq(readObjectives(objectivesPatch(["Controlar gastos"])), ["Controlar gastos"], "o que é gravado no cadastro é o que o perfil lê");
console.log(fail ? `\n${fail} teste(s) falharam` : "\nTodos os testes passaram");
process.exit(fail ? 1 : 0);
