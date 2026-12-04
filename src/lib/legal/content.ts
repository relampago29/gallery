/**
 * Textos legais (Termos, Privacidade, Cookies).
 *
 * Baseados no uso REAL de dados do site (ver PR "RGPD"). Se mudar o que o
 * site recolhe — novo fornecedor, analytics, pagamentos online — estes textos
 * têm de ser atualizados.
 */

export const LEGAL_ENTITY = {
  brand: "Momentos",
  /** Trabalhadora independente (recibos verdes): nome completo, NIF pessoal e domicílio profissional (DL 7/2004, art. 10.º). */
  name: "Vanessa Alves Garcia",
  nif: "215054784",
  address: "Avenida do Brasil, n.º 33, 1.º A, 2735-677",
  email: "vanessa1mc@gmail.com",
  site: "momentos.work",
};

export const LEGAL_UPDATED = "2026-12-04";

export type LegalSection = { h: string; p?: string[]; list?: string[] };
export type LegalDoc = { title: string; intro: string; sections: LegalSection[] };
export type LegalKey = "privacy" | "terms" | "cookies";
type Locale = "pt" | "en";

const E = LEGAL_ENTITY;
const who = `${E.name}, trabalhadora independente (NIF ${E.nif}), ${E.address}, que usa a marca ${E.brand}`;
const whoEn = `${E.name}, self-employed (Portuguese tax number ${E.nif}), ${E.address}, trading as ${E.brand}`;

const pt: Record<LegalKey, LegalDoc> = {
  privacy: {
    title: "Política de Privacidade",
    intro: `Esta política explica que dados pessoais o site ${E.site} recolhe, para quê, durante quanto tempo e que direitos tens. Escrevemo-la com base no que o site faz de facto.`,
    sections: [
      {
        h: "1. Quem é o responsável",
        p: [
          `O responsável pelo tratamento é ${who}. Para qualquer questão sobre os teus dados escreve para ${E.email}.`,
        ],
      },
      {
        h: "2. Que dados recolhemos e porquê",
        list: [
          "Conta de cliente: email, nome de utilizador e password (guardada apenas em formato cifrado pelo Firebase Authentication). Servem para entrares na tua área de cliente. Base legal: execução do contrato (art. 6.º, n.º 1, al. b) RGPD).",
          "Sessões fotográficas privadas: a ligação entre a tua conta e a(s) sessão(ões) que contrataste, incluindo o teu email e o de convidados a quem dês acesso. As fotografias da sessão podem mostrar-te a ti e a outras pessoas. Base legal: execução do contrato.",
          "Pedidos e pagamentos: fotos escolhidas, valor, estado do pedido e datas. O pagamento é feito por MB WAY fora do site e confirmado manualmente; o site não recebe nem guarda dados bancários ou de cartão. Base legal: execução do contrato e cumprimento de obrigações legais (fiscais).",
          "Formulário de contacto: nome, email, assunto e mensagem. A mensagem é enviada por email e não fica guardada na base de dados do site. Base legal: diligências pré-contratuais a teu pedido / interesse legítimo em responder-te.",
          "Fotografias de eventos públicos: podem mostrar pessoas presentes no evento e são publicadas com marca de água. Se aparecres numa foto e quiseres que seja retirada, escreve-nos. Base legal: interesse legítimo e/ou autorização dos organizadores.",
          "Dados técnicos: endereço IP e dados do browser registados automaticamente pelos nossos fornecedores de alojamento por motivos de segurança, e um sinal antispam do Google reCAPTCHA quando usas o formulário de contacto. Base legal: interesse legítimo em manter o site seguro.",
        ],
      },
      {
        h: "3. Quem trata os dados por nossa conta",
        p: [
          "Usamos estes subcontratantes, com contratos que os obrigam a proteger os dados:",
        ],
        list: [
          "Google Firebase (Authentication, Firestore, Storage, Cloud Functions, Hosting) — base de dados e ficheiros na região europe-west1 (Bélgica).",
          "Vercel — alojamento do site.",
          "Resend — envio de emails (verificação de conta, recuperação de password, formulário de contacto).",
          "Google reCAPTCHA — proteção antispam do formulário de contacto.",
          "Google Maps — só se carregares no botão para ver o mapa.",
          "Algumas destas empresas estão sediadas nos EUA. As transferências fazem-se ao abrigo da decisão de adequação UE-EUA (Data Privacy Framework) ou de cláusulas contratuais-tipo aprovadas pela Comissão Europeia.",
        ],
      },
      {
        h: "4. Durante quanto tempo",
        list: [
          "Conta e ligação às sessões: enquanto a conta existir. Ao eliminares a conta são apagadas de imediato.",
          "Pedidos não pagos (pendentes, rejeitados ou cancelados): apagados quando eliminas a conta.",
          "Pedidos pagos: guardados sem qualquer dado que te identifique (sem email, nome, conta ou lista de fotos — só data, valor, número de fotos e estado) até ao fim do 10.º ano seguinte ao pagamento, porque a lei fiscal obriga a conservar registos de suporte durante 10 anos (art. 52.º do Código do IVA). Depois são apagados.",
          "Mensagens de contacto: na caixa de email do responsável, só o tempo necessário para responder e acompanhar o pedido.",
          "Fotografias de sessões privadas: pelo prazo acordado no contrato de serviço fotográfico. Podes pedir a sua eliminação por email.",
          "Registos técnicos dos fornecedores: prazos curtos definidos por cada fornecedor (normalmente até 30 dias).",
        ],
      },
      {
        h: "5. Eliminação de conta",
        p: [
          "Podes eliminar a tua conta a qualquer momento na tua área de cliente (Dashboard → Informação → Eliminar conta). Pedimos a tua password para confirmar que és tu.",
          "Apagamos a conta, o nome de utilizador, o email, os pedidos não pagos e a tua ligação às sessões privadas. Só os pedidos pagos ficam, anonimizados, pelo prazo fiscal descrito acima. Guardamos ainda um registo de que um pedido de eliminação foi cumprido (data e números), sem dados que te identifiquem.",
          "Não guardamos dados \"por precaução\" para eventuais investigações. Se uma autoridade judicial nos pedir dados, só podemos entregar o que ainda existir nessa data e nos termos da lei.",
        ],
      },
      {
        h: "6. Os teus direitos",
        p: [
          `Tens direito de acesso, retificação, apagamento, limitação, portabilidade e oposição. Para os exercer escreve para ${E.email}; respondemos no prazo de um mês. Podes também apresentar reclamação à Comissão Nacional de Proteção de Dados (CNPD), www.cnpd.pt.`,
        ],
      },
      {
        h: "7. Cookies",
        p: ["Usamos apenas cookies estritamente necessários. Vê a Política de Cookies para o detalhe."],
      },
      {
        h: "8. Alterações",
        p: ["Se mudarmos esta política, atualizamos a data no topo. Alterações importantes serão comunicadas por email a quem tiver conta."],
      },
    ],
  },

  terms: {
    title: "Termos de Serviço",
    intro: `Estes termos regulam a utilização do site ${E.site} e a compra de fotografias digitais. Ao criar conta ou fazer um pedido aceitas estes termos.`,
    sections: [
      {
        h: "1. Quem somos",
        p: [`O site é explorado por ${who}. Contacto: ${E.email}.`],
      },
      {
        h: "2. Conta de cliente",
        list: [
          "Tens de indicar um email válido e confirmá-lo. És responsável por manter a password segura.",
          "Podes eliminar a conta a qualquer momento na área de cliente (ver Política de Privacidade).",
          "Podemos suspender contas usadas de forma abusiva ou contrária a estes termos.",
        ],
      },
      {
        h: "3. Sessões privadas",
        p: [
          "As sessões privadas só ficam visíveis para o titular e para os convidados a quem o titular ou o fotógrafo derem acesso. O titular é responsável por quem convida.",
        ],
      },
      {
        h: "4. Pedidos e pagamento",
        list: [
          "Escolhes as fotografias e fazes o pedido no site; o valor é o indicado no momento do pedido.",
          "O pagamento é feito por MB WAY para o número indicado. O pedido só fica confirmado depois de verificarmos o pagamento.",
          "Após confirmação, as fotografias ficam disponíveis para download na tua área de cliente.",
          "A fatura é emitida nos termos da lei fiscal portuguesa.",
        ],
      },
      {
        h: "5. Direito de livre resolução",
        p: [
          "Nos contratos celebrados à distância tens, em regra, 14 dias para desistir sem indicar motivo (Decreto-Lei n.º 24/2014). Em conteúdos digitais esse direito deixa de existir a partir do momento em que, com o teu consentimento prévio e expresso, o download é disponibilizado. Até lá podes cancelar o pedido escrevendo-nos.",
        ],
      },
      {
        h: "6. Direitos de autor e utilização das fotografias",
        list: [
          "As fotografias são obras protegidas pelo Código do Direito de Autor e dos Direitos Conexos. Os direitos de autor pertencem ao fotógrafo.",
          "A compra dá-te uma licença pessoal e não exclusiva para guardar, imprimir e partilhar as fotografias em redes sociais e uso privado, sem fins comerciais.",
          "Não podes remover marcas de água, revender, ou usar as fotografias em publicidade sem autorização escrita.",
          "O fotógrafo pode usar fotografias no portfólio apenas nos termos acordados com os clientes e com a autorização das pessoas retratadas quando necessária.",
        ],
      },
      {
        h: "7. Responsabilidade",
        p: [
          "Fazemos o possível para manter o site disponível e as fotografias acessíveis, mas recomendamos que guardes cópia das fotografias descarregadas. Nada nestes termos limita os teus direitos enquanto consumidor.",
        ],
      },
      {
        h: "8. Reclamações e resolução de litígios",
        p: [
          "Podes reclamar através do Livro de Reclamações Eletrónico (www.livroreclamacoes.pt).",
          "Em caso de litígio de consumo podes recorrer a uma entidade de resolução alternativa de litígios, como o CNIACC — Centro Nacional de Informação e Arbitragem de Conflitos de Consumo (www.cniacc.pt), ou a outra entidade da tua área listada no Portal do Consumidor (www.consumidor.gov.pt).",
        ],
      },
      {
        h: "9. Lei aplicável e alterações",
        p: [
          "Aplica-se a lei portuguesa. Podemos atualizar estes termos; a versão em vigor é a publicada nesta página, com a data no topo. Pedidos já feitos regem-se pela versão em vigor na data do pedido.",
        ],
      },
    ],
  },

  cookies: {
    title: "Política de Cookies",
    intro: "O site usa apenas o mínimo necessário para funcionar. Não usamos cookies de publicidade nem de estatística, por isso não te pedimos consentimento.",
    sections: [
      {
        h: "1. Cookies e armazenamento estritamente necessários",
        list: [
          "__session — cookie de sessão de login (7 dias, só HTTP). Mantém-te autenticado.",
          "sessionStorage do browser — dados de autenticação do Firebase, prazo da sessão e carrinho. Apagados quando fechas o separador.",
        ],
      },
      {
        h: "2. Serviços de terceiros que só carregam se os usares",
        list: [
          "Google reCAPTCHA — carregado quando começas a preencher o formulário de contacto, para bloquear spam. A Google pode definir cookies próprios.",
          "Google Maps — o mapa do estúdio só carrega depois de carregares em \"Mostrar mapa\". A partir daí a Google pode definir cookies próprios.",
        ],
      },
      {
        h: "3. Como controlar",
        p: [
          "Podes apagar ou bloquear cookies nas definições do teu browser. Se bloqueares o cookie de sessão não conseguirás entrar na área de cliente.",
        ],
      },
    ],
  },
};

const en: Record<LegalKey, LegalDoc> = {
  privacy: {
    title: "Privacy Policy",
    intro: `This policy explains what personal data ${E.site} collects, why, for how long, and what your rights are. The Portuguese version prevails.`,
    sections: [
      { h: "1. Controller", p: [`The controller is ${whoEn}. Contact: ${E.email}.`] },
      {
        h: "2. What we collect and why",
        list: [
          "Customer account: email, username and password (stored only in hashed form by Firebase Authentication) — to run your account (contract).",
          "Private photo sessions: the link between your account and your session(s), including your email and that of guests you invite (contract).",
          "Orders: selected photos, amount, status and dates. Payment is made via MB WAY outside the site and confirmed manually; no bank or card data is stored (contract and legal tax obligations).",
          "Contact form: name, email, subject and message, sent by email and not stored in the site database (pre-contractual steps / legitimate interest).",
          "Public event photos may show attendees and are published with a watermark. Ask us if you want a photo of you removed.",
          "Technical data: IP and browser data logged by our hosting providers for security, and a Google reCAPTCHA anti-spam signal when you use the contact form (legitimate interest).",
        ],
      },
      {
        h: "3. Processors",
        list: [
          "Google Firebase (database and files in europe-west1, Belgium), Vercel (hosting), Resend (email), Google reCAPTCHA and Google Maps (only if you load the map).",
          "Some are US-based; transfers rely on the EU-US Data Privacy Framework or EU standard contractual clauses.",
        ],
      },
      {
        h: "4. Retention",
        list: [
          "Account and session links: until you delete your account.",
          "Unpaid orders: deleted with your account.",
          "Paid orders: kept without anything identifying you (date, amount, number of photos, status) until the end of the 10th year after payment, as required by Portuguese tax law (art. 52 of the VAT Code), then deleted.",
          "Contact messages: in the controller's mailbox only as long as needed to handle your request.",
          "Private session photos: as agreed in the photography contract; you can ask for deletion by email.",
          "Provider technical logs: short periods set by each provider (usually up to 30 days).",
        ],
      },
      {
        h: "5. Account deletion",
        p: [
          "You can delete your account at any time from your dashboard (Info → Delete account). We ask for your password to confirm it is you.",
          "We delete your account, username, email, unpaid orders and your links to private sessions. Only paid orders remain, anonymised, for the tax period above. We keep a record that a deletion request was fulfilled (date and counts) with no identifying data.",
          "We do not keep data \"just in case\" for possible investigations; if a judicial authority requests data, we can only provide what still exists at that time.",
        ],
      },
      {
        h: "6. Your rights",
        p: [`Access, rectification, erasure, restriction, portability and objection: write to ${E.email}. You may also complain to the Portuguese supervisory authority, CNPD (www.cnpd.pt).`],
      },
      { h: "7. Cookies", p: ["We only use strictly necessary cookies. See the Cookie Policy."] },
    ],
  },
  terms: {
    title: "Terms of Service",
    intro: `These terms govern the use of ${E.site} and the purchase of digital photos. The Portuguese version prevails.`,
    sections: [
      { h: "1. Who we are", p: [`The site is run by ${whoEn}. Contact: ${E.email}.`] },
      {
        h: "2. Account",
        list: [
          "You must use a valid, verified email and keep your password safe.",
          "You can delete your account at any time from your dashboard.",
          "We may suspend accounts used abusively.",
        ],
      },
      {
        h: "3. Orders and payment",
        list: [
          "Payment is made via MB WAY; orders are confirmed once payment is verified, after which photos are available for download.",
          "Invoices are issued under Portuguese tax law.",
        ],
      },
      {
        h: "4. Right of withdrawal",
        p: ["You generally have 14 days to withdraw from distance contracts (Decree-Law 24/2014). For digital content this right ends once, with your prior express consent, the download is made available."],
      },
      {
        h: "5. Copyright and use",
        list: [
          "Photos are protected by copyright, which remains with the photographer.",
          "Purchase grants a personal, non-exclusive licence for private use and social media sharing, not for commercial use. Do not remove watermarks or resell.",
        ],
      },
      {
        h: "6. Complaints and disputes",
        p: ["Electronic Complaints Book: www.livroreclamacoes.pt. Alternative dispute resolution: CNIACC (www.cniacc.pt) or other entities listed at www.consumidor.gov.pt. Portuguese law applies."],
      },
    ],
  },
  cookies: {
    title: "Cookie Policy",
    intro: "We only use what is strictly necessary for the site to work. No advertising or analytics cookies, so no consent banner.",
    sections: [
      {
        h: "1. Strictly necessary",
        list: [
          "__session — login session cookie (7 days, HTTP-only).",
          "Browser sessionStorage — Firebase auth data, session expiry and cart; cleared when you close the tab.",
        ],
      },
      {
        h: "2. Third-party services loaded only when you use them",
        list: [
          "Google reCAPTCHA — loaded when you start filling in the contact form.",
          "Google Maps — the studio map only loads after you click \"Show map\".",
        ],
      },
      { h: "3. Control", p: ["You can delete or block cookies in your browser settings; blocking the session cookie prevents login."] },
    ],
  },
};

export function getLegalDoc(key: LegalKey, locale: string): LegalDoc {
  const l: Locale = locale === "en" ? "en" : "pt";
  return (l === "en" ? en : pt)[key];
}
