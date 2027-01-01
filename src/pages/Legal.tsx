import { Link } from "react-router-dom";
import { Logo } from "../components/Logo";
import { CONTACT_EMAIL, CONTROLLER, LEGAL_VERSION } from "../lib/legal";

type Sec = [string, string[]];
const vigencia = LEGAL_VERSION.split("-").reverse().join("/");

const PRIVACIDADE: Sec[] = [
  ["1. Quem é o controlador", [`O MyFinance é um projeto independente de ${CONTROLLER}, pessoa física, que atua como controlador dos dados pessoais tratados no aplicativo, nos termos da Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018). Canal para dúvidas e para exercer seus direitos: ${CONTACT_EMAIL}.`]],
  ["2. Quais dados tratamos", [
    "Conta: e-mail e senha (guardada somente em forma criptografada, com hash) ou, se você usar Google ou Apple, os dados que esses serviços compartilham, como nome e e-mail.",
    "Perfil: nome, data de nascimento (usada apenas para confirmar a maioridade) e, se você quiser, celular e suas preferências de uso (objetivos financeiros, rotina de acompanhamento e meio principal de gastos).",
    "Dados financeiros que você mesmo registra: lançamentos, contas a pagar, cartões, compras, faturas, orçamentos, metas e recorrências. O MyFinance não acessa suas contas bancárias nem movimenta dinheiro.",
    "Dados técnicos: endereço IP, navegador e horários de acesso, registrados pelos provedores de autenticação e hospedagem para segurança e funcionamento.",
  ]],
  ["3. Para que usamos e em que base legal", [
    "Criar sua conta, autenticar o acesso e prestar o serviço: execução de contrato (art. 7º, V).",
    "Confirmar a maioridade e proteger a conta contra fraudes e acessos indevidos: legítimo interesse e prevenção à fraude (art. 7º, IX, e art. 11, II, g, quando aplicável).",
    "Personalizar a interface com suas preferências e usar o celular, se informado: consentimento (art. 7º, I), que você pode retirar a qualquer momento.",
    "Não vendemos seus dados, não os usamos para publicidade e não tomamos decisões automatizadas sobre você.",
  ]],
  ["4. Com quem compartilhamos", ["Usamos operadores que tratam os dados em nosso nome: Supabase (autenticação e banco de dados), Vercel (hospedagem do aplicativo) e, se você escolher, Google ou Apple (login). Esses serviços podem armazenar ou processar dados fora do Brasil; nesses casos, a transferência internacional ocorre com as garantias previstas no art. 33 da LGPD e nos contratos desses provedores."]],
  ["5. Por quanto tempo guardamos", ["Mantemos seus dados enquanto sua conta existir. Ao excluir a conta, os dados da conta e os dados financeiros são apagados do banco de dados. Cópias de segurança e registros técnicos dos provedores podem permanecer por um curto período, conforme as regras deles, e depois são descartados."]],
  ["6. Seus direitos (art. 18 da LGPD)", [
    "Você pode confirmar se tratamos seus dados, acessá-los, corrigi-los, pedir anonimização, bloqueio ou eliminação, solicitar a portabilidade, saber com quem os compartilhamos e revogar o consentimento.",
    `Direto no aplicativo: edite seus dados em Perfil; baixe uma cópia completa em Configurações (backup); apague os dados financeiros ou exclua a conta em Configurações. Para qualquer outro pedido, escreva para ${CONTACT_EMAIL}; respondemos em até 15 dias.`,
    "Se entender que seus direitos não foram respeitados, você pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).",
  ]],
  ["7. Segurança", ["Adotamos conexão criptografada (HTTPS), isolamento dos dados de cada usuário no banco (cada pessoa só acessa os próprios registros), senhas com hash, política de senha mínima, desconexão dos outros aparelhos ao trocar a senha e cabeçalhos de segurança. Nenhum sistema é totalmente invulnerável; em caso de incidente que possa causar risco ou dano relevante, comunicaremos você e a ANPD, conforme o art. 48 da LGPD."]],
  ["8. Cookies e armazenamento local", ["Usamos apenas o armazenamento do navegador estritamente necessário: manter sua sessão, o tema escolhido e o controle das explicações já exibidas. Não usamos cookies de publicidade nem rastreadores de terceiros."]],
  ["9. Crianças e adolescentes", ["O MyFinance é destinado a maiores de 18 anos. Não coletamos intencionalmente dados de menores; se identificarmos uma conta nessa situação, ela será excluída."]],
  ["10. Alterações desta política", [`Podemos atualizar esta política. A versão vigente é a de ${vigencia} e as mudanças relevantes serão avisadas no aplicativo.`]],
];

const TERMOS: Sec[] = [
  ["1. Aceite", ["Ao criar uma conta ou entrar no MyFinance, você declara ter lido e aceitado estes Termos e a Política de Privacidade. Se não concordar, não utilize o aplicativo."]],
  ["2. O que é o MyFinance", ["Ferramenta de organização financeira pessoal: registro de lançamentos, cartões, faturas, orçamentos, metas e relatórios. Não é instituição financeira, não movimenta nem guarda dinheiro, não acessa suas contas bancárias e não oferece consultoria financeira, de investimentos ou jurídica. Os números exibidos dependem do que você registra."]],
  ["3. Cadastro e conta", ["É necessário ter 18 anos ou mais e informar dados verdadeiros. Você é responsável por manter sua senha em sigilo e pelas atividades feitas na sua conta; avise-nos se suspeitar de acesso indevido."]],
  ["4. Uso adequado", ["Use o aplicativo de forma lícita e pessoal. É proibido tentar acessar dados de outras pessoas, burlar medidas de segurança, sobrecarregar o serviço, copiar ou fazer engenharia reversa do aplicativo e usar a marca ou a identidade visual sem autorização."]],
  ["5. Seus dados", ["Os dados financeiros registrados são seus. Você pode exportá-los, apagá-los ou excluir a conta quando quiser. O tratamento segue a Política de Privacidade e a LGPD."]],
  ["6. Disponibilidade e mudanças", ["O MyFinance é um projeto independente, oferecido sem custo e no estado em que se encontra. Pode haver interrupções, erros ou mudanças de funcionalidades. Recomendamos manter uma cópia (backup) dos seus dados."]],
  ["7. Responsabilidade", ["Empregamos esforços razoáveis para que o aplicativo funcione corretamente, mas não garantimos ausência de erros nem resultados financeiros. Na extensão permitida pela lei e sem prejudicar direitos que a legislação assegura ao consumidor, não respondemos por decisões tomadas com base nas informações exibidas."]],
  ["8. Propriedade intelectual", [`O código, a marca MyFinance, o logo e a identidade visual pertencem a ${CONTROLLER}, com todos os direitos reservados. O uso do aplicativo não transfere nenhum desses direitos.`]],
  ["9. Encerramento", ["Você pode excluir sua conta a qualquer momento em Configurações. Podemos suspender ou encerrar contas que violem estes Termos ou coloquem a segurança do serviço em risco."]],
  ["10. Lei aplicável", [`Estes Termos seguem as leis do Brasil. Dúvidas: ${CONTACT_EMAIL}. Versão vigente: ${vigencia}.`]],
];

export default function Legal({ kind }: { kind: "privacidade" | "termos" }) {
  const priv = kind === "privacidade";
  return (
    <div className="mx-auto min-h-dvh max-w-3xl px-5 py-8 sm:py-12">
      <header className="mb-8 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-3"><Logo size={32} /></Link>
        <Link to="/" className="text-sm text-[var(--accent)] hover:underline">Voltar ao aplicativo</Link>
      </header>
      <h1 className="text-3xl font-semibold tracking-tight">{priv ? "Política de Privacidade" : "Termos de Uso"}</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Versão de {vigencia}</p>
      <div className="mt-8 space-y-7">
        {(priv ? PRIVACIDADE : TERMOS).map(([title, paras]) => (
          <section key={title}>
            <h2 className="mb-2 text-lg font-medium">{title}</h2>
            <div className="space-y-2.5 text-sm leading-relaxed text-[var(--muted)]">{paras.map((p) => <p key={p}>{p}</p>)}</div>
          </section>
        ))}
      </div>
      <nav className="mt-10 flex gap-4 border-t border-[var(--line)] pt-5 text-sm"><Link to="/termos" className="text-[var(--accent)] hover:underline">Termos de Uso</Link><Link to="/privacidade" className="text-[var(--accent)] hover:underline">Política de Privacidade</Link></nav>
    </div>
  );
}
