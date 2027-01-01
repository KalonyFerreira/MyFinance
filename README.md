<p align="center">
  <img src="docs/banner.png" alt="MyFinance: seu controle financeiro pessoal" width="100%" />
</p>

<h1 align="center">MyFinance</h1>

<p align="center">
  <b>Aplicativo de controle financeiro pessoal que mostra o saldo de hoje e o que ainda vai entrar e sair:<br />
  transações, cartões e faturas, orçamentos, metas e relatórios, no computador e no celular.</b>
</p>

<p align="center">
  <img alt="Status: concluído e em refinamento" src="https://img.shields.io/badge/STATUS-CONCLU%C3%8DDO_E_EM_REFINAMENTO-16A34A?style=for-the-badge" />
  <img alt="React 19" src="https://img.shields.io/badge/REACT-19-0EA5C6?style=for-the-badge&logo=react&logoColor=white" />
  <img alt="TypeScript 7" src="https://img.shields.io/badge/TYPESCRIPT-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img alt="Vite 8" src="https://img.shields.io/badge/VITE-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <br />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/TAILWIND_CSS-4-0891B2?style=for-the-badge&logo=tailwindcss&logoColor=white" />
  <img alt="Banco de dados: Supabase com PostgreSQL" src="https://img.shields.io/badge/SUPABASE-POSTGRESQL-2F9E6E?style=for-the-badge&logo=supabase&logoColor=white" />
  <img alt="Deploy na Vercel" src="https://img.shields.io/badge/DEPLOY-VERCEL-111111?style=for-the-badge&logo=vercel&logoColor=white" />
  <br />
  <img alt="Projeto de portfólio" src="https://img.shields.io/badge/PROJETO-PORTF%C3%93LIO-2563EB?style=for-the-badge" />
  <img alt="Conventional Commits" src="https://img.shields.io/badge/COMMITS-CONVENTIONAL-F97316?style=for-the-badge" />
</p>

<p align="center">
  <a href="#sobre-o-projeto">Sobre o projeto</a> ·
  <a href="#funcionalidades">Funcionalidades</a> ·
  <a href="#tecnologias">Tecnologias</a> ·
  <a href="#executar-localmente">Executar localmente</a> ·
  <a href="#desafios-técnicos">Desafios técnicos</a> ·
  <a href="#aprendizados-na-prática">Aprendizados</a>
</p>

---

## Sobre o projeto

O MyFinance mostra, em uma tela, o dinheiro que você tem hoje, o que ainda vai entrar e sair nos próximos dias e quanto vai sobrar depois de pagar as faturas. Ele reúne transações, contas a pagar, cartões com parcelamento, orçamentos, metas e análises, tudo calculado a partir de uma única fonte de dados.

<!-- Demo: quando houver o link da Vercel, adicione "Veja funcionando" como primeiro item da navegação acima -->

### O problema

Aplicativos de finanças costumam falhar de duas formas: ou são planilhas bonitas que obrigam a pessoa a fazer as contas sozinha, ou misturam coisas diferentes e passam números que não conferem. O exemplo mais comum é o cartão de crédito: a compra é lançada como despesa, depois o pagamento da fatura vira outra despesa, e o mesmo gasto aparece duas vezes.

### O que quis resolver

- **Saber o que realmente posso gastar.** Separar o dinheiro que existe agora (saldo atual) do que ainda vai acontecer (saldo projetado).
- **Nunca contar o mesmo gasto duas vezes.** Compra, parcela, fatura e pagamento são coisas distintas e cada uma tem o seu papel.
- **Um produto só, em qualquer tela.** Nada de versão reduzida no celular: todas as funções existem nos dois formatos, com layouts pensados para cada um.

### Decisões de desenvolvimento

- **Sem servidor próprio.** O aplicativo fala direto com o Supabase, e o isolamento entre usuários é garantido pelo banco, não por código no navegador.
- **Uma fonte de verdade.** Saldos, totais, faturas e projeções são valores derivados dos lançamentos, nunca cópias guardadas.
- **Regras financeiras isoladas e testadas.** A lógica de parcelas, faturas e pagamentos fica separada da interface, o que permite testá-la sozinha.
- **Interface com identidade própria,** com tema escuro em azul-noite e tema claro, vidro translúcido sobre um fundo em degradê azul, sem brilhos decorativos, e animações curtas e funcionais.
- **Gráficos feitos no próprio projeto,** em SVG e sem biblioteca externa, para controlar tamanho, interação e cores em cada tema.

## Funcionalidades

| Área | O que o aplicativo oferece |
|---|---|
| **Início** | Saldo atual, saldo projetado para 30 dias em destaque separado, resultado do mês, receitas e despesas com comparativo mensal, despesas por categoria e próximos lançamentos, incluindo faturas a vencer |
| **Transações** | Criação, edição e exclusão (com desfazer), busca, filtros de realizadas e futuras, janelas de 10, 30 e 90 dias, receitas previstas e despesas pendentes, exportação em CSV |
| **Pagamentos** | Contas pendentes (pagar, receber e antecipar), faturas de cartão abertas, futuras e pagas com pagamento integral ou parcial, cartões com compras à vista e parceladas, e recorrências semanais, mensais ou anuais |
| **Planejamento** | Orçamentos por categoria, criados e excluídos pelo usuário, cada um com cor própria; metas com prazo, aportes e histórico |
| **Relatórios** | Gráficos interativos com tooltips e legendas: receitas versus despesas, evolução do saldo dia a dia, despesas por categoria, comparação com o período anterior, distribuição por dia da semana e acompanhamento de orçamentos com percentual usado, filtros de período, intervalo de datas, categoria e tipo, e insights calculados somente com os dados reais do usuário |
| **Conta e segurança** | Cadastro e login por e-mail ou com Google e Apple, política de senha com medidor de força, recuperação de senha com link de uso único, troca de senha com confirmação da senha atual e desconexão dos outros aparelhos, cadastro inicial guiado com escolha de vários objetivos financeiros e perfil com dados pessoais |
| **Privacidade (LGPD)** | Termos de Uso e Política de Privacidade públicos, aceite registrado com versão e data, confirmação de maioridade, coleta mínima de dados, exportação dos dados, exclusão dos dados financeiros e exclusão completa da conta |
| **Configurações** | Tema escuro, claro ou do sistema; backup completo dos dados; encerramento de sessão em todos os aparelhos; exclusão dos dados financeiros |
| **Experiência** | Navegação própria para desktop e celular, seletor de período por ano, semestre e mês, datas no padrão brasileiro, explicação curta nas páginas internas, alternância entre tema claro e escuro na tela inicial com transição animada, fundo animado na entrada, respeito à preferência de movimento reduzido, instalável como aplicativo (PWA) |

<!-- Quando houver capturas de tela, salve em docs/screenshots/ e referencie aqui. -->

## Tecnologias

| Tecnologia | Como é usada no projeto |
|---|---|
| **React e TypeScript** | Interface em componentes, com tipagem nas regras financeiras para evitar erros de valor, data e situação |
| **Vite** | Ambiente de desenvolvimento e compilação de produção |
| **React Router** | Navegação entre áreas, com redirecionamento de endereços antigos |
| **Tailwind CSS** | Design system próprio com variáveis de cor, raio, sombra e tema claro e escuro |
| **Framer Motion** | Transições entre telas, valores animados, abas e janelas |
| **SVG** | Gráficos próprios de linha, colunas e rosca, com mouse, toque e teclado |
| **Supabase (Auth)** | Cadastro, login, sessões e recuperação de senha |
| **Supabase (PostgreSQL)** | Persistência, Row Level Security e restrições de integridade |
| **Vercel** | Hospedagem estática com cabeçalhos de segurança |
| **Testes automatizados** | Verificação da lógica de parcelas, faturas, pagamentos e análises |

## Aprendizados na prática

- **Modelagem de dados financeiros.** Aprendi, errando e corrigindo, a diferença entre *caixa* (o que saiu da conta) e *competência* (a que mês o gasto pertence), e como o cartão de crédito vive nesses dois mundos ao mesmo tempo.
- **Segurança desde o banco.** Entendi na prática por que uma chave exposta no navegador só é segura se o banco isolar cada usuário, e passei a pensar em permissões antes de pensar em telas.
- **Estado compartilhado e otimista.** Construí uma interface que responde na hora e desfaz a mudança quando o servidor recusa, sem deixar a tela e os dados divergirem.
- **Dinheiro e arredondamento.** Trabalhar com centavos inteiros, dividir parcelas e fechar a conta sem diferença de um centavo.
- **Responsividade de verdade.** Projetar duas navegações diferentes para o mesmo produto, em vez de apenas encolher o layout.
- **Testar o que importa.** Descobrir que os testes mais valiosos são os da regra de negócio, e que um teste que falha pode estar errado tanto quanto o código.
- **Ciclo completo.** Do desenho da interface ao banco, à publicação e à correção de problemas reais em produção.

## Desafios técnicos

**Regras financeiras**
- Saldo atual, saldo projetado e despesas do mês respondem a perguntas diferentes e precisam de regras próprias.
- Uma compra no cartão não reduz o saldo; o pagamento da fatura reduz, mas não pode virar uma nova despesa nos gráficos e orçamentos.
- Compra à vista conta no mês da compra; cada parcela conta no mês da fatura em que aparece, e as parcelas precisam somar exatamente o valor total.
- Faturas parcialmente pagas, vencidas ou que atravessam meses e anos precisam manter o saldo restante correto.

**Arquitetura**
- Garantir que Início, Transações e Pagamentos leiam os mesmos registros e nunca discordem.
- Fazer as recorrências gerarem lançamentos futuros sem duplicar o mesmo vencimento, mesmo se o aplicativo for aberto várias vezes.
- Migrar de um modelo com contas, transferências e vencimentos em tabelas separadas para um modelo único, sem perder dados.

**Persistência**
- Atualizações otimistas com reversão quando a gravação falha.
- Isolamento por usuário e limites de valores aplicados no próprio banco.
- Evolução do banco em etapas versionadas, preservando o que já existia.

**Experiência do usuário**
- Navegação que funciona bem no polegar (celular) e no mouse (desktop) sem esconder nenhuma função.
- Formulários e listas que cabem em telas pequenas, sem cortar opções.
- Explicar áreas e regras financeiras sem poluir a tela.
- Gráficos que se ajustam a qualquer largura e mantêm o tooltip sempre dentro da área visível.
- Cores de categoria que continuam distinguíveis no tema escuro, inclusive para pessoas com daltonismo.

## Em evolução

O que ainda estou estudando e pretendo aprimorar:

- Uso offline com sincronização segura dos dados
- Proteção contra bots no cadastro e no login
- Testes automatizados da interface e integração contínua
- Juros e rotativo no cartão, e edição de compras já registradas
- Notificações de vencimentos
- Exportação de relatórios em PDF

## Executar localmente

**Pré-requisitos:** Node.js (versão LTS), Git e uma conta gratuita no [Supabase](https://supabase.com).

```bash
git clone https://github.com/KalonyFerreira/myfinance.git
cd myfinance
npm install
```

1. No Supabase, crie um projeto e execute, **em ordem numérica**, os scripts SQL da pasta `supabase/migrations` no *SQL Editor*.
2. Crie o arquivo `.env.local` na raiz do projeto, com os dados de *Project Settings > API*:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sua-chave-publica
# Opcional: logins sociais já ativados no Supabase (google, apple)
VITE_OAUTH_PROVIDERS=
```

3. Inicie:

```bash
npm run dev                 # desenvolvimento
npm run build               # compilação de produção
npm run lint                # análise estática
node tests/cards.test.mts       # testes de cartões, parcelas e faturas (Node 22 ou superior)
node tests/analytics.test.mts   # testes de períodos, saldo e categorias
node tests/demo.test.mts        # testes de recorrências, senhas e do gerador de dados de teste
node tests/objectives.test.mts  # testes dos objetivos financeiros do perfil
```

> Use apenas a chave **pública** do Supabase. Variáveis `VITE_*` ficam visíveis no navegador; chaves privadas nunca devem entrar no projeto.
>
> Para publicar na Vercel, cadastre as mesmas variáveis no projeto e, no Supabase, informe o endereço do site em *Authentication > URL Configuration*.

## Desenvolvedor

**Kalony Ferreira** · Estudante de Ciência da Computação na UNICSUL · [GitHub](https://github.com/KalonyFerreira)

O MyFinance é um projeto pessoal de portfólio. Todos os direitos reservados: o código, a identidade visual e a marca não podem ser copiados, redistribuídos ou reutilizados sem autorização do autor.
