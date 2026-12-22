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

Aplicativo de **controle financeiro pessoal** que funciona como um único produto no computador e no celular. Reúne o dinheiro disponível, a previsão dos próximos dias, transações, contas a pagar, cartões de crédito com parcelamento, orçamentos, metas e análises, tudo calculado a partir de uma única fonte de dados por usuário.

Este é um **projeto pessoal de portfólio**, idealizado, projetado e desenvolvido por [Kalony Ferreira](https://github.com/KalonyFerreira): da identidade visual e da experiência de uso às regras financeiras, ao banco de dados e à publicação.

<!-- Demo: adicione aqui o link do deploy na Vercel -->

## Funcionalidades

| Área | O que o aplicativo oferece |
|---|---|
| **Visão geral** | Saldo atual (o dinheiro efetivamente disponível), saldo projetado para 30 dias em destaque separado, resultado do mês, receitas e despesas com comparativo mensal, despesas por categoria e próximos lançamentos, incluindo faturas a vencer |
| **Transações** | Criação, edição e exclusão (com desfazer), busca, filtros de realizadas e futuras, janelas de 10, 30 e 90 dias, receitas previstas e despesas pendentes, exportação em CSV |
| **Central de pagamentos** | Contas pendentes (pagar, receber e **antecipar**), faturas de cartão abertas, futuras e pagas com pagamento integral ou parcial, cartões com compras à vista e parceladas, e recorrências semanais, mensais ou anuais |
| **Planejamento** | Orçamentos por categoria, criados e excluídos pelo usuário, cada um com cor própria; metas com prazo, aportes e histórico |
| **Análises** | Relatórios com evolução por semestre e comparação de categorias com o mês anterior; insights calculados somente com os dados reais do usuário |
| **Conta** | Cadastro e login, recuperação de senha, cadastro inicial guiado, perfil com dados pessoais e troca de senha |
| **Configurações** | Tema escuro, claro ou do sistema; backup completo dos dados; encerramento de sessão em todos os aparelhos; exclusão dos dados financeiros |
| **Experiência** | Navegação própria para desktop e celular, seletor de período por ano, semestre e mês, datas no padrão brasileiro, explicação curta de cada área, instalável como aplicativo (PWA) |

## Arquitetura

### Visão geral

O MyFinance é uma **aplicação de página única** (SPA) em React e TypeScript, sem servidor próprio. O navegador conversa diretamente com o Supabase, que fornece autenticação e um banco PostgreSQL. Como não há camada intermediária, o isolamento entre usuários e a integridade dos dados são responsabilidade do banco, por meio de regras de acesso por linha e restrições de integridade. A hospedagem é estática, na Vercel.

### Fonte única de verdade

Todas as telas leem os mesmos registros, mantidos por um provedor de estado central. Home, transações e central de pagamentos nunca guardam cópias próprias dos números: saldos, totais, faturas e projeções são **valores derivados**, recalculados a partir dos lançamentos. É isso que impede que um mesmo valor apareça duas vezes ou que duas telas discordem.

As alterações são **otimistas**: a interface muda na hora e a gravação segue em segundo plano; se o servidor recusar, a mudança é desfeita e o usuário é avisado.

### Modelo financeiro

- **Lançamentos realizados e programados** convivem no mesmo conjunto, diferenciados pela situação (realizado ou pendente) e por um vencimento. Pagar ou antecipar uma despesa **atualiza o lançamento original**, sem criar um segundo registro.
- **Saldo atual** considera só o que já aconteceu: lançamentos realizados e pagamentos de fatura. Lançamentos futuros e compras no cartão não o alteram.
- **Saldo projetado** soma ao saldo atual as receitas futuras e subtrai as despesas futuras e as faturas que vencem na janela de 30 dias.
- **Recorrências** são regras, não lançamentos. Elas geram lançamentos pendentes com vencimento até 60 dias à frente, de forma idempotente (o mesmo vencimento nunca é gerado duas vezes), e todas as telas passam a enxergá-los automaticamente.

### Cartões de crédito

Compra, parcela, fatura e pagamento são **eventos distintos**, e a fatura não é armazenada: é calculada a partir das parcelas e dos pagamentos, o que elimina totais desatualizados.

- A data de fechamento decide em qual fatura a compra entra; o vencimento depende da relação entre fechamento e vencimento do cartão.
- O valor é dividido em centavos, e a última parcela absorve a diferença de arredondamento.
- Para orçamentos e gráficos, a **compra à vista** conta no mês da compra e cada **parcela** conta no mês da fatura em que aparece. O **pagamento da fatura reduz o saldo, mas não é uma nova despesa**, evitando contagem em duplicidade.
- Faturas podem ser pagas integral ou parcialmente; o restante permanece em aberto e uma fatura vencida com saldo devedor é sinalizada como atrasada.

### Interface e experiência

- **Navegação adaptativa:** barra lateral fixa e recolhível no desktop; no celular, barra inferior flutuante com as áreas principais e menu lateral com todas as demais.
- **Design system próprio:** tokens de cor, raio, sombra e movimento, tema escuro e claro, efeito *glass* aplicado com moderação, animações curtas e com propósito, respeitando a preferência de movimento reduzido do sistema.
- **Responsividade real:** cada tela tem composição própria para desktop e celular, em vez de apenas reduzir o layout.
- **Explicação contextual:** cada área traz uma descrição curta, exibida na primeira visita e acessível depois por um ícone.

### Qualidade

A lógica financeira mais sensível (parcelamento, vencimentos de fatura, competência, pagamentos parciais e quitação) é coberta por **testes automatizados**, que verificam, entre outros pontos, compras que atravessam meses e anos e a ausência de duplicidade em saldos e gráficos. O projeto também passa por análise estática e auditoria de dependências.

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Interface | React, TypeScript, Vite, React Router, Tailwind CSS, Framer Motion, Lucide |
| Dados e autenticação | Supabase (Auth e PostgreSQL com Row Level Security) |
| Hospedagem | Vercel |

## Segurança

- **Isolamento por usuário no banco:** todas as tabelas usam Row Level Security; cada pessoa só enxerga e altera os próprios registros.
- **Autenticação delegada** ao Supabase Auth (hash de senhas, sessões e recuperação de senha); o aplicativo nunca guarda senhas.
- **Somente a chave pública** do serviço existe no navegador; nenhuma chave privilegiada faz parte do aplicativo.
- **Cabeçalhos de segurança** na hospedagem: política de conteúdo (CSP), proteção contra clickjacking, bloqueio de tipo de conteúdo, política de referência, permissões e HSTS.
- **Integridade no servidor:** restrições de tamanho e de valores válidos no próprio banco, além da validação nos formulários.
- **Mínimo necessário:** as atualizações enviam apenas os campos permitidos e as mensagens de erro exibidas ao usuário são genéricas.
- **Dependências** sem vulnerabilidades conhecidas na última auditoria.

Pontos de atenção assumidos: não há criptografia adicional por coluna (os dados contam com a criptografia em trânsito e em repouso do provedor), nem proteção contra bots ou limitação de requisições além da que o serviço de autenticação já aplica.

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

- Uso offline com sincronização segura
- Proteção contra bots no cadastro e no login
- Testes automatizados da interface e integração contínua
- Juros e rotativo no cartão; edição de compras já registradas
- Notificações de vencimentos
- Exportação de relatórios em PDF

## Desenvolvedor

**Kalony Ferreira** · Estudante de Ciência da Computação na UNICSUL · [GitHub](https://github.com/KalonyFerreira)

## Direitos

MyFinance é um projeto pessoal apresentado como portfólio. Todos os direitos reservados: o código, a identidade visual e a marca não podem ser copiados, redistribuídos ou reutilizados sem autorização do autor.
