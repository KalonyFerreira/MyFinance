<p align="center">
  <img src="docs/banner.png" alt="MyFinance: seu controle financeiro pessoal" width="720" />
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase&logoColor=white" />
  <img alt="Vercel" src="https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white" />
</p>

# MyFinance

Aplicativo de **controle financeiro pessoal** que funciona como um único produto no computador e no celular. Reúne o saldo disponível, a previsão dos próximos dias, transações, contas a pagar, cartões de crédito com parcelamento, orçamentos, metas e análises, tudo calculado a partir de uma única fonte de dados por usuário.

> Projeto independente, idealizado e desenvolvido por [Kalony Ferreira](https://github.com/KalonyFerreira).

<!-- Demo: adicione aqui o link do deploy na Vercel -->

## Funcionalidades

| Área | O que existe hoje |
|---|---|
| **Visão geral** | Saldo atual (dinheiro efetivamente disponível), saldo projetado para 30 dias em destaque separado, resultado do mês, receitas e despesas com comparativo mensal, despesas por categoria e próximos lançamentos (10 dias), incluindo faturas a vencer |
| **Transações** | Criar, editar e excluir (com desfazer); busca; filtros Todas, Realizadas e Futuras; janela de 10, 30, 90 dias ou tudo; receitas previstas e despesas pendentes; exportação em CSV |
| **Central de pagamentos** | **Pendentes:** pagar, receber, **antecipar** e agendar lançamentos. **Faturas:** abertas, futuras e pagas, com pagamento integral ou parcial e detalhes por compra. **Cartões:** cadastro de cartões e compras à vista ou parceladas. **Recorrências:** semanais, mensais ou anuais, que geram lançamentos futuros sozinhas |
| **Planejamento** | **Orçamentos** por categoria (criar, excluir, ajustar limite, cor própria por categoria nova) e **metas** com prazo, aportes e histórico |
| **Análises** | **Relatórios** com evolução por semestre e comparação de categorias com o mês anterior; **insights** calculados somente com os dados do usuário |
| **Conta** | Cadastro e login por e-mail e senha, recuperação de senha, cadastro inicial (onboarding), perfil com dados pessoais e troca de senha |
| **Configurações** | Tema escuro, claro ou do sistema; backup completo em JSON; sair de todos os aparelhos; apagar os dados financeiros; atalhos de teclado |
| **Experiência** | Sidebar recolhível no desktop; barra inferior e menu lateral no celular; seletor de período por ano, semestre e mês (2026 e 2027); datas em dd/mm/aaaa; explicação curta de cada aba; instalável como PWA (sem uso offline) |
| **Sobre** | Apresentação do projeto e do desenvolvedor |

### Como o dinheiro é contado

- **Saldo atual** considera apenas o que já aconteceu: lançamentos realizados e pagamentos de fatura. Lançamentos futuros e compras no cartão **não** reduzem o saldo.
- **Saldo projetado** = saldo atual + receitas futuras − despesas futuras − faturas que vencem nos próximos 30 dias.
- **Uma fonte de dados:** Home, Transações e Central de pagamentos consultam os mesmos registros, então nada é contado duas vezes.
- **Cartão de crédito:** compra, parcela, fatura e pagamento são eventos separados. A fatura é calculada a partir das parcelas. Para orçamentos e gráficos, a compra à vista entra no mês da compra e cada parcela entra no mês da fatura em que aparece. O **pagamento da fatura reduz o saldo, mas não é uma nova despesa**.

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Interface | React 19, TypeScript, Vite, React Router, Tailwind CSS 4, Framer Motion, Lucide |
| Dados e autenticação | Supabase (Auth e PostgreSQL com Row Level Security) |
| Hospedagem | Vercel |
| Qualidade | ESLint/Oxlint (`npm run lint`), testes da lógica de cartões (`tests/`) |

## Arquitetura

```
src/
├── components/
│   ├── layout/       sidebar, barra inferior, menu lateral e estrutura das páginas
│   └── ui/           componentes reutilizáveis (campos, gráficos, abas, valores animados)
├── data/             constantes de dados
├── lib/              regras e estado: provedor financeiro, autenticação, cartões e faturas, tipos
├── pages/            telas (uma por rota; Sections.tsx reúne as telas com abas)
supabase/migrations/  scripts SQL, em ordem numérica
tests/                testes da lógica de cartões, parcelas e faturas
public/               ícones, manifesto PWA e logo
docs/                 imagens do repositório
```

**Rotas:** `/` · `/transacoes` · `/pagamentos` · `/planejamento` · `/analises` · `/configuracoes` · `/perfil` · `/sobre`. Endereços antigos (como `/agenda` e `/orcamentos`) redirecionam para as telas atuais.

**Estado e persistência:** um provedor central (`FinanceProvider`) carrega os dados do Supabase, expõe os valores calculados (saldos, totais, faturas) e aplica as alterações de forma otimista, desfazendo a mudança se o servidor recusar. Não há backend próprio: o navegador conversa direto com o Supabase, e o isolamento entre usuários é feito pelo banco.

**Banco de dados:** `transactions` (realizados e pendentes), `budgets`, `goals`, `goal_contributions`, `recurring`, `cards`, `card_purchases`, `card_installments` e `card_payments`. As tabelas `accounts`, `transfers` e `bills` pertencem a versões anteriores, continuam no banco e não são mais usadas.

## Instalação e execução

**Pré-requisitos:** Node.js (versão LTS), Git e uma conta gratuita no [Supabase](https://supabase.com).

```bash
git clone https://github.com/KalonyFerreira/myfinance.git
cd myfinance
npm install
```

1. No Supabase, crie um projeto e execute **em ordem** os arquivos de `supabase/migrations/` no *SQL Editor*.
2. Crie o arquivo `.env.local` na raiz, com os dados de *Project Settings > API*:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sua-chave-publica
# Opcional: e-mail que enxerga as ferramentas de desenvolvedor em Configurações
VITE_DEV_EMAIL=
```

3. Inicie o projeto:

```bash
npm run dev      # servidor de desenvolvimento
npm run build    # compilação de produção
npm run lint     # análise estática
node tests/cards.test.mts   # testes da lógica de cartões (Node 22 ou superior)
```

**Deploy:** na Vercel, importe o repositório e cadastre as mesmas variáveis de ambiente. O `vercel.json` já contém o redirecionamento das rotas e os cabeçalhos de segurança. No Supabase, em *Authentication > URL Configuration*, informe o endereço do site para o link de recuperação de senha funcionar.

## Segurança

Implementado:

- **Row Level Security** em todas as tabelas: cada usuário só lê e altera os próprios registros.
- Autenticação, hash de senhas e sessões gerenciados pelo **Supabase Auth**; o app nunca guarda senhas.
- Somente a **chave pública** do Supabase existe no front-end. Chaves privadas não fazem parte do código.
- **Cabeçalhos HTTP** (`vercel.json`): Content-Security-Policy, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy e HSTS.
- Limites de tamanho e valores válidos **no banco** (restrições `check`), além da validação nos formulários.
- Atualizações enviam apenas campos permitidos; mensagens de erro ao usuário são genéricas.
- Dependências sem vulnerabilidades conhecidas na última verificação com `npm audit`.

Observações importantes:

- Variáveis `VITE_*` ficam visíveis no navegador. Nunca coloque chaves privadas (como `service_role`) nelas.
- Os dados financeiros são protegidos pela criptografia em trânsito e em repouso do Supabase; não há criptografia adicional por coluna.
- Ainda não há proteção contra bots (captcha) nem limite de requisições próprio, além do que o Supabase Auth já aplica.

## Interface

<!-- Quando houver capturas, salve em docs/screenshots/ e referencie aqui. -->

| Visão geral (desktop) | Visão geral (celular) |
|---|---|
| _captura pendente_ | _captura pendente_ |

| Central de pagamentos | Planejamento |
|---|---|
| _captura pendente_ | _captura pendente_ |

## Roadmap

**Planejado (ainda não implementado):**

- Uso offline com sincronização segura dos dados
- Proteção contra bots no cadastro e no login
- Testes automatizados da interface e integração contínua (CI)
- Juros e rotativo no cartão; edição de compras já registradas
- Notificações de vencimentos
- Exportação de relatórios em PDF

## Desenvolvedor

**Kalony Ferreira** · Estudante de Ciência da Computação na UNICSUL · [GitHub](https://github.com/KalonyFerreira)

## Licença

Este repositório ainda não define uma licença. Sem ela, o código permanece com todos os direitos reservados ao autor.
