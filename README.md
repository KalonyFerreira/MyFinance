<p align="center">
  <img src="docs/banner.png" alt="MyFinance: seu controle financeiro pessoal" width="100%" />
</p>

<h1 align="center">MyFinance</h1>

<p align="center">
  <b>Aplicativo de controle financeiro pessoal que mostra o saldo de hoje e o que ainda vai entrar e sair:<br />
  transações, cartões e faturas, orçamentos, metas e relatórios, no computador e no celular.</b>
</p>

<p align="center">
  <img alt="Status: concluído" src="https://img.shields.io/badge/STATUS-CONCLU%C3%8DDO-16A34A?style=for-the-badge" />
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
  <a href="#demonstração">Demonstração</a> ·
  <a href="#1-visão-geral">Visão geral</a> ·
  <a href="#2-levantamento-de-requisitos">Requisitos</a> ·
  <a href="#3-arquitetura">Arquitetura</a> ·
  <a href="#4-modelo-de-dados">Dados</a> ·
  <a href="#7-qualidade-e-testes">Qualidade</a> ·
  <a href="#9-executar-localmente">Executar localmente</a>
</p>

---

## Demonstração

As prévias abaixo não têm som. Clique em uma delas para assistir ao vídeo completo, com som, no YouTube.

### O sistema completo

<p align="center">
  <a href="https://youtu.be/9OcemU1M78o"><img src="docs/videos/overview.webp" alt="Prévia do overview: início, cartões, relatórios e troca de tema no computador e no celular" width="100%" /></a>
</p>

<p align="center">
  <a href="https://youtu.be/9OcemU1M78o"><b>▶ Assistir ao overview no YouTube</b></a> · 1 min
</p>

### Um dia de uso

<p align="center">
  <a href="https://youtu.be/QWbtIxZ0v_0"><img src="docs/videos/dia-a-dia.webp" alt="Prévia do uso no dia a dia: pagar uma conta, registrar uma compra e consultar o saldo" width="100%" /></a>
</p>

<p align="center">
  <a href="https://youtu.be/QWbtIxZ0v_0"><b>▶ Assistir ao dia a dia no YouTube</b></a> · 45 s
</p>

<sub>Gravado com as telas reais do aplicativo e dados fictícios.</sub>

## 1. Visão geral

O MyFinance mostra, em uma tela, o dinheiro disponível hoje, o que ainda vai entrar e sair nos próximos dias e quanto vai sobrar depois de pagar as faturas. Reúne transações, contas a pagar, cartões com parcelamento, orçamentos, metas e análises, tudo calculado a partir dos mesmos lançamentos.

<!-- Demo: quando houver o link da Vercel, adicione "Veja funcionando" como primeiro item da navegação acima -->

### Problema

Aplicativos de finanças costumam ser planilhas bonitas, que deixam as contas para a pessoa, ou misturam coisas diferentes e mostram números que não conferem. O caso mais comum é o cartão de crédito: a compra é lançada como despesa, o pagamento da fatura vira outra, e o mesmo gasto aparece duas vezes.

### Objetivos

| Objetivo | Como o produto atende |
|---|---|
| Saber quanto realmente se pode gastar | Saldo atual separado do saldo projetado |
| Nunca contar o mesmo gasto duas vezes | Compra, parcela, fatura e pagamento tratados como eventos distintos |
| Ter o produto completo em qualquer tela | Navegação própria para computador e celular, com as mesmas funções |

### Público e escopo

Pessoas físicas que controlam as próprias finanças, com lançamentos registrados manualmente. Cada usuário vê apenas os próprios dados.

**Fora do escopo desta versão:** integração com bancos (Open Finance), uso offline, juros e rotativo do cartão, notificações de vencimento e exportação em PDF.

## 2. Levantamento de requisitos

Os requisitos partem do problema descrito acima e registram o que a versão atual entrega.

### Requisitos funcionais

| ID | Módulo | O sistema deve |
|---|---|---|
| RF01 | Acesso | Permitir cadastro e login por e-mail ou provedores sociais (Google e Apple, quando ativados) |
| RF02 | Acesso | Recuperar a senha por link de uso único e trocá-la mediante a senha atual |
| RF03 | Cadastro inicial | Registrar vários objetivos financeiros e preferências, editáveis depois no perfil |
| RF04 | Início | Exibir saldo atual, saldo projetado para 30 dias, receitas, despesas, categorias e próximos lançamentos |
| RF05 | Transações | Criar, editar e excluir (com desfazer), buscar, filtrar e exportar em CSV |
| RF06 | Pagamentos | Pagar, receber e antecipar lançamentos pendentes |
| RF07 | Recorrências | Gerar lançamentos semanais, mensais ou anuais |
| RF08 | Cartões | Registrar cartões e compras à vista ou parceladas |
| RF09 | Faturas | Acompanhar faturas abertas, futuras e pagas, com pagamento integral ou parcial |
| RF10 | Planejamento | Manter orçamentos por categoria e metas com prazo, aportes e histórico |
| RF11 | Relatórios | Apresentar gráficos interativos com filtros e insights calculados com dados reais |
| RF12 | Privacidade | Registrar o aceite dos termos, exportar dados, excluir dados financeiros e excluir a conta |
| RF13 | Configurações | Alternar tema (escuro, claro ou do sistema), gerar backup e encerrar as sessões |

### Requisitos não funcionais

| ID | Categoria | Requisito |
|---|---|---|
| RNF01 | Segurança | Isolamento por usuário aplicado no banco (Row Level Security) |
| RNF02 | Segurança | Cabeçalhos HTTP restritivos (CSP, HSTS e bloqueio de incorporação em frames) |
| RNF03 | Privacidade | Conformidade com a LGPD: coleta mínima, consentimento versionado e eliminação dos dados |
| RNF04 | Usabilidade | Interface responsiva, em português, com datas e valores no padrão brasileiro |
| RNF05 | Acessibilidade | Navegação por teclado nos gráficos e respeito à redução de movimento |
| RNF06 | Confiabilidade | Atualização otimista, revertida quando a gravação falha |
| RNF07 | Portabilidade | Instalável como aplicativo (PWA) |

### Regras de negócio

| ID | Regra |
|---|---|
| RN01 | O saldo atual considera apenas lançamentos realizados e pagamentos de fatura |
| RN02 | Compra no cartão não reduz o saldo; o pagamento da fatura reduz, sem virar nova despesa nos gráficos |
| RN03 | Compra até o dia do fechamento entra na fatura do mês; depois dele, na seguinte |
| RN04 | Compra à vista conta no mês da compra; cada parcela conta no mês da sua fatura |
| RN05 | As parcelas somam exatamente o total, com a diferença de centavos na última |
| RN06 | Compras aceitam de 1 a 48 parcelas; fechamento e vencimento vão do dia 1 ao 28 |
| RN07 | O pagamento de uma fatura não pode passar do valor restante |
| RN08 | Uma recorrência nunca gera o mesmo vencimento duas vezes |
| RN09 | A senha exige 8 caracteres, letra e número, e não pode ser uma senha comum |

## 3. Arquitetura

Aplicação de página única, sem servidor próprio: o navegador conversa direto com o Supabase, e o banco garante o isolamento entre usuários.

```mermaid
flowchart LR
  U[Usuário] --> UI[Interface em React]
  UI --> R[Regras financeiras em TypeScript]
  UI --> A[Supabase Auth]
  UI --> D[(PostgreSQL com RLS)]
  V[Vercel] -. entrega os arquivos .-> UI
```

| Camada | Responsabilidade |
|---|---|
| **Interface** | Telas, componentes, gráficos em SVG próprios e temas |
| **Estado** | Carrega os dados, aplica atualizações otimistas e calcula os valores derivados |
| **Regras** | Saldos, faturas, parcelas, recorrências e análises, isoladas da interface e testadas |
| **Dados** | Autenticação, persistência, restrições de integridade e políticas de acesso |

### Decisões técnicas

| Decisão | Motivo |
|---|---|
| Supabase no lugar de um back-end próprio | Autenticação e banco prontos, com segurança aplicada nos próprios dados |
| Saldos e faturas calculados, nunca armazenados | Evita que telas diferentes mostrem números diferentes |
| Gráficos em SVG, sem biblioteca | Controle de tamanho, interação e cores em cada tema |
| Lançamentos realizados e pendentes na mesma tabela | Início, Transações e Pagamentos leem os mesmos registros |

## 4. Modelo de dados

```mermaid
erDiagram
  USUARIO ||--o{ TRANSACTIONS : registra
  USUARIO ||--o{ BUDGETS : define
  USUARIO ||--o{ GOALS : cria
  USUARIO ||--o{ CARDS : possui
  USUARIO ||--o{ RECURRING : agenda
  GOALS ||--o{ GOAL_CONTRIBUTIONS : recebe
  RECURRING ||--o{ TRANSACTIONS : gera
  CARDS ||--o{ CARD_PURCHASES : tem
  CARD_PURCHASES ||--o{ CARD_INSTALLMENTS : divide
  CARDS ||--o{ CARD_PAYMENTS : recebe
```

A fatura não é uma tabela: é calculada a partir das parcelas e dos pagamentos. Os objetivos e preferências do perfil ficam nos metadados do usuário, na autenticação.

## 5. Tecnologias

| Tecnologia | Uso no projeto |
|---|---|
| **React 19 e TypeScript** | Interface em componentes e tipagem das regras financeiras |
| **Vite** | Desenvolvimento e compilação |
| **React Router** | Navegação e redirecionamento de endereços antigos |
| **Tailwind CSS** | Design system com variáveis de cor e temas |
| **Framer Motion** | Transições e animações |
| **Supabase** | Autenticação e PostgreSQL |
| **Vercel** | Hospedagem com cabeçalhos de segurança |
| **oxlint** | Análise estática |

## 6. Etapas de desenvolvimento

O desenvolvimento foi incremental, com commits no padrão Conventional Commits.

| Etapa | Entregas |
|---|---|
| 1. Base | Navegação responsiva, login, dados no Supabase e publicação na Vercel |
| 2. Núcleo financeiro | Transações, orçamentos, metas, recorrências, relatórios e insights |
| 3. Conta e design | Perfil, configurações, temas e redesenho da interface |
| 4. Pagamentos | Cartões, parcelamento e faturas; unificação dos lançamentos |
| 5. Privacidade | Termos, política e exclusão de conta |
| 6. Refinamento | Identidade visual, gráficos interativos, login e objetivos múltiplos |

## 7. Qualidade e testes

| Suíte | O que verifica |
|---|---|
| `tests/cards.test.mts` | Cartões, parcelas e faturas |
| `tests/analytics.test.mts` | Períodos, evolução do saldo e categorias |
| `tests/demo.test.mts` | Recorrências, senhas e gerador de dados de teste |
| `tests/objectives.test.mts` | Objetivos financeiros do perfil |

A cada entrega, a compilação (com verificação de tipos), o lint e os testes são executados manualmente.

## 8. Desafios e aprendizados

- **Caixa e competência.** O cartão de crédito vive nos dois mundos: o que saiu da conta e o mês a que o gasto pertence.
- **Segurança desde o banco.** Uma chave exposta no navegador só é segura se o banco isolar cada usuário.
- **Estado otimista.** Responder na hora e desfazer quando o servidor recusa, sem deixar tela e dados divergirem.
- **Dinheiro e arredondamento.** Dividir parcelas em centavos inteiros e fechar a conta sem diferença.
- **Responsividade de verdade.** Duas navegações para o mesmo produto, em vez de só encolher o layout.
- **Testar o que importa.** Os testes mais valiosos são os da regra de negócio.

## 9. Executar localmente

**Pré-requisitos:** Node.js (versão LTS), Git e uma conta gratuita no [Supabase](https://supabase.com).

```bash
git clone https://github.com/KalonyFerreira/myfinance.git
cd myfinance
npm install
```

1. No Supabase, crie um projeto e execute, **em ordem numérica**, os scripts SQL da pasta `supabase/migrations` no *SQL Editor*. Eles começam no `002` e pressupõem as tabelas iniciais `transactions` e `budgets`, cujo script ainda não está no repositório.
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

## 10. Desenvolvedor

**Kalony Ferreira** · Estudante de Ciência da Computação na UNICSUL · [GitHub](https://github.com/KalonyFerreira)

O MyFinance é um projeto pessoal de portfólio. Todos os direitos reservados: o código, a identidade visual e a marca não podem ser copiados, redistribuídos ou reutilizados sem autorização do autor.
