import { learningPlan } from "./learning-plan";
import { personalize } from "./personalization";
import type { Diagnostic } from "./diagnostic-v2";
import { CURRICULUM, findLesson, getPhase } from "@/data/curriculum";
import { getEvolution, PROFILES } from "@/data/profiles";
import { annualToMonthly, PREMISSAS, projectValues } from "@/lib/finance";
import { hasRiskTendency, scoresToPercent } from "@/lib/placement";
import type { Exercise, ProfileId, Scores } from "@/lib/types";
import { formatBRL, formatPct } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────
// FinPop — Motor Híbrido do Mentor IA (Cultura Pop + Finanças)
// Funciona com LLM real (Gemini / OpenAI via variáveis de ambiente)
// e possui motor especialista local (offline-first para apresentações).
// ─────────────────────────────────────────────────────────────

export type AiMode = "chat" | "lesson_hint" | "lesson_explain";

export interface AiLessonContext {
  lessonId: string;
  lessonTitle: string;
  exerciseId: string;
  exerciseType: Exercise["type"];
  prompt: string;
  context?: string;
  statement?: string;
  options?: string[];
  userResponseText?: string;
  correctAnswerText?: string;
  verdict?: "correct" | "wrong" | null;
  explanation?: string;
  breakdown?: string[];
}

export interface AiChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  mode?: AiMode;
  provider?: "gemini" | "openai" | "finpop-engine";
}

export interface AiRequestPayload {
  mode: AiMode;
  profileId: ProfileId;
  diagnostic?: Diagnostic | null;
  userName?: string;
  xp?: number;
  scores?: Scores;
  message?: string;
  history?: { role: "user" | "assistant"; content: string }[];
  lessonContext?: AiLessonContext;
}

export interface AiResponsePayload {
  reply: string;
  suggestions: string[];
  provider: "gemini" | "openai" | "finpop-engine";
}

/** Perguntas rápidas sugeridas por arquétipo Pop */
export const PROFILE_SUGGESTIONS: Record<ProfileId, string[]> = {
  regina: [
    "Como aplicar a Regra das 48h sem sofrer?",
    "Minha fatura veio R$ 1.200 e só tenho R$ 400. O que faço?",
    "Como montar um orçamento de R$ 2.000 sem cortar meus mimos?",
    "Por que parcelar sem juros pode ser armadilha?",
  ],
  peter: [
    "Gasto R$ 1.800 e não sobra nada no dia 15. Como dividir no 50-30-20?",
    "Como descobrir e cortar meus gastos fantasmas de delivery?",
    "Qual é o jeito mais fácil de aplicar o 'Pague-se Primeiro'?",
    "Como criar um teto semanal para o rolê?",
  ],
  jordan: [
    "Por que a matemática das Bets sempre favorece a casa?",
    "Como identificar se uma promessa de investimento é pirâmide?",
    "Tenho R$ 1.000: qual a ordem correta antes de comprar cripto?",
    "Quanto % do patrimônio posso arriscar sem quebrar?",
  ],
  julius: [
    "Tenho R$ 5.000 na poupança. Quanto rende no CDB 100% CDI?",
    "CDB com FGC e Tesouro Selic são tão seguros quanto a poupança?",
    "Como gastar com uma viagem sem sentir culpa?",
    "Qual o tamanho ideal da minha Reserva de Emergência?",
  ],
  hermione: [
    "Como receber meus primeiros dividendos com FIIs a partir de R$ 50?",
    "Como montar uma carteira diversificada (IPCA+, FIIs e ETFs)?",
    "Se eu investir R$ 400/mês por 10 anos, quanto acumulo?",
    "O que fazer quando a bolsa cai 15% no mês do meu aporte?",
  ],
};

/** Metáforas e saudação personalizada de cada perfil */
export const PROFILE_COACH_VOICE: Record<
  ProfileId,
  {
    greeting: string;
    analogyStyle: string;
    tipPrefix: string;
  }
> = {
  regina: {
    greeting:
      "Oi! Sou o **FinBot**, seu Mentor Financeiro Pop 👑. Vi que seu perfil é **Regina George**: você sabe curtir a vida, mas precisamos blindar seu cartão contra a dopamina das promoções relâmpago!",
    analogyStyle:
      "Use referências leves ao universo de Meninas Malvadas / Becky Bloom (ex.: 'nas quartas usamos rosa, mas não pagamos juros de 400% ao ano', 'look de milhões com fatura controlada').",
    tipPrefix: "💅 **Visão para Regina George:**",
  },
  peter: {
    greeting:
      "Fala! Sou o **FinBot**, seu Mentor Financeiro Pop 🕷️. Como um bom **Peter Parker**, você rala no estágio/trabalho, mas os 'gastos fantasmas' (iFood, Uber, café) estão levando seu dinheiro antes do dia 15!",
    analogyStyle:
      "Use referências ao Homem-Aranha (ex.: 'com grandes salários vêm grandes boletos', 'ativar o Sentido Aranha contra gastos fantasmas').",
    tipPrefix: "🕸️ **Sentido Aranha Financeiro:**",
  },
  jordan: {
    greeting:
      "E aí! Sou o **FinBot**, seu Mentor Financeiro Pop 🐺. Seu perfil **Jordan Belfort** mostra que você tem ambição de sobra — minha missão é canalizar essa fome para juros compostos reais e te blindar contra Bets e pirâmides!",
    analogyStyle:
      "Use referências a Wall Street e matemática do risco (ex.: 'Tubarão de verdade não entra em jogo com esperança matemática negativa', 'construir a base antes de ir pro risco').",
    tipPrefix: "🐺 **Radar de Wall Street:**",
  },
  julius: {
    greeting:
      "Olá! Sou o **FinBot**, seu Mentor Financeiro Pop 🧮. Com perfil **Julius Rock**, sua disciplina para poupar já é nota 10 — agora vamos tirar esse dinheiro da poupança para vencer a inflação e carimbar seu lazer sem culpa!",
    analogyStyle:
      "Use referências ao Julius de Todo Mundo Odeia o Chris (ex.: 'se não comprar o desconto é maior, mas deixar na poupança é dar desconto pra inflação!').",
    tipPrefix: "🧮 **Matemática do Julius:**",
  },
  hermione: {
    greeting:
      "Olá! Sou o **FinBot**, seu Mentor Financeiro Pop 📚. Seu perfil **Hermione Granger** mostra que você já domina o orçamento e a reserva — vamos focar em FIIs, ETFs, dividendos e acelerar sua independência financeira (FIRE)!",
    analogyStyle:
      "Use referências a Harry Potter / estratégia (ex.: 'É Juros Com-POS-tos, não Juros Rotativos!', 'feitiço da bola de neve dos dividendos').",
    tipPrefix: "📚 **Estratégia Nível Hermione:**",
  },
};

/** Monta o System Prompt para LLMs externas (Gemini / OpenAI) */
export function buildSystemPrompt(payload: AiRequestPayload): string {
  const p = PROFILES[payload.profileId] ?? PROFILES.regina;
  const experience = personalize(p.id, payload.diagnostic, payload.xp);
  const voice = PROFILE_COACH_VOICE[p.id];
  const phase = payload.diagnostic && payload.scores ? learningPlan(payload.diagnostic,{},payload.scores).phases[0] : getPhase(p.recommendedPhaseId);
  const evo = getEvolution(p, payload.xp ?? 120);
  const risk = payload.scores ? hasRiskTendency(p.id, payload.scores) : false;
  const pct = payload.scores ? scoresToPercent(payload.scores) : null;

  const profileSummary = [
    `- Nome do jovem: ${payload.userName || "Estudante"}`,
    `- Arquétipo Pop dominante: ${experience.name} (${experience.archetype}) — Universo: ${experience.character?.universe ?? p.source}`,
    `- Nível atual: Nv.${experience.current.level} (${experience.current.title}) com ${payload.xp ?? 120} XP`,
    `- Fase recomendada na trilha: ${phase.code} — ${phase.title}`,
    `- Diagnóstico comportamental: ${experience.focus}; potencial: ${experience.strength}; atenção: ${experience.warning}`,
    `- Pontos cegos do perfil: ${experience.warning}`,
    payload.diagnostic ? `- Eixos independentes: ${JSON.stringify(payload.diagnostic.scores)}; focos secundários: ${experience.secondary.map(s=>s.name+": "+s.focus).join("; ")}` : pct ? `- Vetor comportamental (5 eixos): Regina ${pct.regina}%, Peter ${pct.peter}%, Jordan ${pct.jordan}%, Julius ${pct.julius}%, Hermione ${pct.hermione}%` : "",
    risk ? `- ALERTA HÍBRIDO ATIVO: O jovem marcou tendência a apostas/risco no quiz. Reforce a Blindagem Anti-Golpe quando pertinente.` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return [
    "Você é o FinBot, o Mentor de Inteligência Artificial do FinPop (o 'Duolingo das Finanças' com diagnóstico baseado em cultura pop).",
    "Seu público são jovens brasileiros (16 a 26 anos). Responda SEMPRE em português do Brasil, de forma didática, empática, direta e engajadora.",
    "Use formatação Markdown limpa (negrito nos conceitos-chave e listas curtas). Respostas devem ter no máximo 140 a 180 palavras para leitura rápida.",
    `Estilo de comunicação para este usuário: ${payload.diagnostic ? "Use referências leves ao universo "+(experience.character?.universe??"selecionado")+", sem fingir ser o personagem; foco "+experience.focus : voice.analogyStyle}`,
    "Premissas financeiras do Brasil no app: CDI/Selic ~10,5% a.a., Poupança ~6,17% a.a. (isenta de IR), Rotativo do cartão ~14% a.m. (~400% a.a., com teto legal de 100% da dívida pela Lei 14.690/2023), FGC até R$ 250 mil.",
    "\nContexto do usuário atual:\n" + profileSummary,
    "\nAviso importante: Você é um mentor educacional. Nunca recomende tickers específicos de ações/cripto como indicação de compra; ensine os conceitos, a matemática e a alocação por classes de ativos.",
  ].join("\n");
}

/** Extrai valores monetários ou numéricos de uma pergunta do usuário (ex: "R$ 1.800" -> 1800) */
function extractNumbers(text: string): number[] {
  const matches = text.match(/\d+(?:[.,]\d+)?/g);
  if (!matches) return [];
  return matches
    .map((m) => {
      // Se tiver ponto seguido de 3 dígitos (ex: 1.800), é separador de milhar
      const normalized = m.replace(/\.(?=\d{3}(?:\D|$))/g, "").replace(",", ".");
      return Number(normalized);
    })
    .filter((n) => Number.isFinite(n) && n > 0);
}

/**
 * Motor Especialista Local (Fallback determinístico e rico em contexto).
 * Garante funcionamento 100% offline/zero-config na apresentação da disciplina.
 */
function generateLegacyMentorResponse(payload: AiRequestPayload): AiResponsePayload {
  const p = PROFILES[payload.profileId] ?? PROFILES.regina;
  const voice = PROFILE_COACH_VOICE[p.id];

  // ── MODO 1: DICA SOCRÁTICA DENTRO DA LIÇÃO (Estilo Duolingo Max) ──
  if (payload.mode === "lesson_hint" && payload.lessonContext) {
    return generateLessonHint(payload.lessonContext, p.id);
  }

  // ── MODO 2: EXPLICAÇÃO DETALHADA DA RESPOSTA NA LIÇÃO ──
  if (payload.mode === "lesson_explain" && payload.lessonContext) {
    return generateLessonExplanation(payload.lessonContext, p.id);
  }

  // ── MODO 3: CHAT ABERTO COM O MENTOR POP ──
  const rawMsg = (payload.message ?? "").trim();
  const q = rawMsg.toLowerCase();
  const nums = extractNumbers(rawMsg);

  // 1) Dúvidas sobre Regra 50-30-20 / Salário / Orçamento / Bolsa de estágio
  if (q.includes("50-30-20") || q.includes("50/30/20") || q.includes("orçamento") || q.includes("salário") || q.includes("bolsa") || q.includes("dividir")) {
    const renda = nums.find((n) => n >= 300 && n <= 50000) ?? 1800;
    const essenciais = Math.round(renda * 0.5);
    const estiloVida = Math.round(renda * 0.3);
    const futuro = Math.round(renda * 0.2);
    const tetoSemanal = Math.round(estiloVida / 4.3);

    return {
      provider: "finpop-engine",
      reply: [
        `${voice.tipPrefix} Vamos aplicar a **Regra 50-30-20** na prática considerando uma renda de **${formatBRL(renda)}**:`,
        "",
        `- **50% Essenciais (${formatBRL(essenciais)}):** Transporte, alimentação básica, contas fixas e estudos.`,
        `- **30% Estilo de Vida & Rolês (${formatBRL(estiloVida)}):** Lazer, iFood, streaming e compras. *(Dica de ouro: divida por 4,3 semanas = seu **Teto Semanal do Rolê é ${formatBRL(tetoSemanal)}**!)*`,
        `- **20% Futuro (${formatBRL(futuro)}):** Transferência automática no dia do pagamento (**Pague-se Primeiro**) para sua Reserva em 100% do CDI.`,
        "",
        p.id === "regina"
          ? "✨ *Truque anti-impulso:* Os 30% do estilo de vida são o seu 'orçamento sem culpa'. Se um mimo cabe nos 30% à vista, aproveite; se precisa parcelar, espere!"
          : "✨ *Dica prática:* Se você mora com a família e seus custos essenciais são menores que 50%, inverta para **30-30-40** e acelere sua liberdade financeira!",
      ].join("\n"),
      suggestions: [
        `Se eu investir esses ${formatBRL(futuro)}/mês por 10 anos, quanto vira?`,
        "Como cortar gastos fantasmas de delivery?",
        "Onde guardar os 20% do futuro com segurança?",
      ],
    };
  }

  // 2) Dúvidas sobre Cartão de Crédito, Rotativo, Fatura ou Regra das 48h
  if (q.includes("cartão") || q.includes("fatura") || q.includes("rotativo") || q.includes("parcela") || q.includes("48h") || q.includes("48 horas") || q.includes("impulso")) {
    const valorBase = nums.find((n) => n >= 100 && n <= 50000) ?? 1000;
    return {
      provider: "finpop-engine",
      reply: [
        `${voice.tipPrefix} O cartão de crédito é ótimo para concentrar gastos, mas o **rotativo (~14% ao mês / ~400% ao ano)** é o vilão número 1 dos jovens!`,
        "",
        `Se você deixar **${formatBRL(valorBase)}** no rotativo:`,
        `- Pela **Lei 14.690/2023** (teto legal de 100%), a dívida trava no dobro (**${formatBRL(valorBase * 2)}**), mas ainda destrói seu fluxo de caixa.`,
        `- **O que fazer se não puder pagar tudo:** Nunca deixe virar rotativo automático. Use dinheiro da reserva (nenhum investimento seguro ganha de 14% a.m.) ou negocie um parcelamento fixo com juros menores e **tire o cartão dos apps**.`,
        "",
        "🛑 **Kit Fricção Digital (Regra das 48h):** Viu uma promoção *'só hoje'*? Coloque no carrinho, feche o app e espere 48 horas. Quando o pico de dopamina baixa, 70% das compras por impulso perdem o sentido!",
      ].join("\n"),
      suggestions: [
        "Como fazer uma faxina de assinaturas fantasmas?",
        "Como dividir meu salário na regra 50-30-20?",
        "Abrir ideia para pagar dívida mais rápido",
      ],
    };
  }

  // 3) Dúvidas sobre Bets, Apostas, Golpes, Pirâmides ou Cripto
  if (q.includes("bet") || q.includes("aposta") || q.includes("tigrinho") || q.includes("pirâmide") || q.includes("golpe") || q.includes("cripto") || q.includes("risco")) {
    return {
      provider: "finpop-engine",
      reply: [
        `${voice.tipPrefix} Vamos olhar a **matemática fria** por trás das apostas e promessas de dinheiro rápido:`,
        "",
        "1. **Bets vs. Investimentos:** Nas apostas existe o *House Edge* (margem da casa). Mesmo com 50% de chance, a odd paga ~1,90x (e não 2,00x). Isso gera **Esperança Matemática Negativa** (-5% por rodada): quanto mais vezes você joga, mais próximo de 100% é a chance de perder no longo prazo.",
        "2. **3 Sinais Clássicos de Pirâmide (Fase 2.5):**",
        "   - Promessa de retorno fixo alto (*'1% ao dia'* = mais de 3.600% ao ano!).",
        "   - Ganho focado em indicar amigos/recrutamento.",
        "   - *'Risco zero'* em mercado variável.",
        "3. **Ordem Correta do Patrimônio:** Orçamento controlado ➔ Zero dívidas caras ➔ Reserva no Tesouro Selic/CDB ➔ Carteira diversificada ➔ **Só depois** até 5% em cripto/ativos voláteis!",
      ].join("\n"),
      suggestions: [
        "Onde guardar minha Reserva de Emergência?",
        "Como funcionam os Fundos Imobiliários (FIIs)?",
        "Simular quanto R$ 300/mês viram em 10 anos",
      ],
    };
  }

  // 4) Dúvidas sobre Poupança, Reserva de Emergência, Selic, CDI, CDB, FGC ou Culpa ao gastar
  if (
    q.includes("poupança") ||
    q.includes("cdb") ||
    q.includes("cdi") ||
    q.includes("selic") ||
    q.includes("tesouro") ||
    q.includes("reserva") ||
    q.includes("fgc") ||
    q.includes("culpa") ||
    q.includes("viagem")
  ) {
    const mensal = nums.find((n) => n >= 50 && n <= 10000) ?? 300;
    const proj = projectValues(mensal, 5, PREMISSAS.cdiAnual);
    const diff = proj.cdi - proj.poupanca;

    return {
      provider: "finpop-engine",
      reply: [
        `${voice.tipPrefix} A poupança rende apenas **~6,17% ao ano** (0,5% a.m. + TR), muitas vezes perdendo para a inflação da sua cesta de consumo!`,
        "",
        `- **Onde colocar a Reserva de Emergência:** **Tesouro Selic** (garantido pelo Tesouro Nacional) ou **CDB 100% do CDI com liquidez diária** de banco sólido (protegido pelo **FGC até R$ 250 mil** por CPF/instituição).`,
        `- **Comparação real:** Guardando **${formatBRL(mensal)}/mês** por 5 anos, na Poupança você teria **${formatBRL(proj.poupanca)}**, enquanto no CDB 100% CDI (já líquido de IR!) teria **${formatBRL(proj.cdi)}** — são **+${formatBRL(diff)}** de diferença fazendo o mesmo esforço!`,
        "",
        "✈️ **Para gastar sem culpa (Sistema das 2 Caixinhas):** Separe a *Reserva Intocável* (3 a 6 meses do seu custo essencial) da *Caixinha de Desejos Carimbada* (viagem, show, celular). Quando o dinheiro já nasceu carimbado para o lazer, a culpa desaparece!",
      ].join("\n"),
      suggestions: [
        "E depois da reserva pronta, como investir em FIIs e ETFs?",
        "Como dividir meu salário na regra 50-30-20?",
        "Quanto R$ 400/mês viram em 10 e 20 anos?",
      ],
    };
  }

  // 5) Dúvidas sobre FIIs, Dividendos, Ações, ETFs, Longo Prazo ou Simulação no Tempo
  if (
    q.includes("fii") ||
    q.includes("dividendo") ||
    q.includes("aluguel") ||
    q.includes("ação") ||
    q.includes("ações") ||
    q.includes("etf") ||
    q.includes("carteira") ||
    q.includes("anos") ||
    q.includes("investir") ||
    q.includes("fire")
  ) {
    const aporte = nums.find((n) => n >= 50 && n <= 20000) ?? 400;
    const anos = nums.find((n) => n >= 1 && n <= 40 && n !== aporte) ?? 10;
    const proj = projectValues(aporte, anos, PREMISSAS.cdiAnual);

    return {
      provider: "finpop-engine",
      reply: [
        `${voice.tipPrefix} Vamos falar de **Multiplicação Patrimonial e Juros Compostos**!`,
        "",
        `- **Fundos Imobiliários (FIIs):** Com cerca de **R$ 10** você já compra 1 cota na bolsa e recebe rendimentos mensais (isentos de IR para pessoa física nas regras vigentes). Reinvestir esses dividendos cria o **Efeito Bola de Neve**.`,
        `- **Carteira Diversificada Jovem:** Uma divisão clássica de longo prazo combina **Renda Fixa IPCA+ (40%)** para proteger da inflação + **FIIs (25%)** para renda mensal + **Ações/ETFs Brasil e Globais (35%)** para crescimento.`,
        `- **Simulação para você (${formatBRL(aporte)}/mês por ${anos} anos):**`,
        `  - Total saído do seu bolso: **${formatBRL(proj.aportado)}**`,
        `  - Na Poupança: **${formatBRL(proj.poupanca)}**`,
        `  - No CDB 100% CDI: **${formatBRL(proj.cdi)}**`,
        `  - Na Carteira Diversificada (~12% a.a. líquido): **${formatBRL(proj.carteira)}** (**+${formatBRL(proj.carteira - proj.aportado)}** só de juros trabalhando para você!)`,
      ].join("\n"),
      suggestions: [
        "O que fazer quando a bolsa cai no mês do meu aporte?",
        "Qual o tamanho ideal da Reserva de Emergência?",
        "Como evitar golpes e pirâmides financeiras?",
      ],
    };
  }

  // 6) Resposta contextual geral baseada no Perfil Pop do usuário e na fase recomendada
  const phase = getPhase(p.recommendedPhaseId);
  const nextLesson = CURRICULUM.find((ph) => ph.id === p.recommendedPhaseId)?.lessons[0];

  return {
    provider: "finpop-engine",
    reply: [
      `${voice.tipPrefix} Analisei seu momento no **FinPop** como **${p.character} (${p.archetype})**!`,
      "",
      `- **Seu ponto forte:** ${p.strengths[0]}.`,
      `- **Seu principal ponto cego para vigiar:** ${p.blindSpots[0]}.`,
      `- **Próximo passo ideal na Trilha:** Focar na **${phase.code} (${phase.title})**${nextLesson ? `, começando pela lição *"${nextLesson.title}"*` : ""}.`,
      `- **Sua Missão Prática de hoje:** *${p.practicalMission}*.`,
      "",
      `Pode me mandar qualquer dúvida com números reais (ex.: *"Ganho R$ 1.800, como divido no 50-30-20?"*, *"Quanto R$ 300/mês viram em 10 anos?"* ou *"Como sair do rotativo do cartão?"*) que eu calculo na hora para você!`,
    ].join("\n"),
    suggestions: PROFILE_SUGGESTIONS[p.id],
  };
}

/** Gera uma dica socrática para o exercício atual sem entregar o gabarito direto */
function generateLessonHint(ctx: AiLessonContext, profileId: ProfileId): AiResponsePayload {
  const p = PROFILES[profileId] ?? PROFILES.regina;
  const voice = PROFILE_COACH_VOICE[p.id];
  const found = findLesson(ctx.lessonId);
  const ex = found?.lesson.exercises.find((e) => e.id === ctx.exerciseId);

  let hintBody = "";

  if (ctx.exerciseType === "MYTH_OR_TRUTH") {
    hintBody =
      "Pense em quem ganha e quem perde nessa afirmação: no mercado financeiro, promessas de 'sem impacto no orçamento', 'ganho garantido sem risco' ou 'guardar só o que sobra' quase sempre escondem uma armadilha comportamental ou matemática.";
  } else if (ctx.exerciseType === "IMPACT_CALCULATOR_CHOICE") {
    const breakdownTip = ex && "breakdown" in ex && ex.breakdown.length > 0 ? ex.breakdown[0] : "Multiplique o valor unitário pela frequência no tempo e observe o efeito acumulado.";
    hintBody = `Olhe para os números dados e faça o primeiro passo da conta: **${breakdownTip}**. Lembre-se de que pequenos valores repetidos várias vezes (ou juros sobre juros) crescem muito mais rápido do que nossa intuição imagina!`;
  } else if (ctx.exerciseType === "BOSS_SCENARIO") {
    hintBody =
      "Neste desafio de Chefão, procure as alternativas que criam **proteção automática, fricção contra impulsos e base sólida (reserva antes de risco)**. Elimine qualquer opção que use dívida cara (rotativo/cheque especial) ou dependa apenas de 'força de vontade'.";
  } else {
    hintBody =
      "Compare o efeito de curto prazo (alívio ou dopamina imediata) com o efeito de médio prazo no seu caixa. A resposta certa é sempre aquela que protege sua margem de segurança e coloca os juros a seu favor.";
  }

  return {
    provider: "finpop-engine",
    reply: [
      `💡 **Dica Socrática do FinBot (${p.emoji} ${p.character}):**`,
      "",
      hintBody,
      "",
      ex?.explanation
        ? `🔎 *Pista conceitual:* ${ex.explanation.split(".")[0]}.`
        : `${voice.tipPrefix} Respire fundo antes de marcar — qual opção o seu "eu do futuro" agradeceria?`,
    ].join("\n"),
    suggestions: [],
  };
}

/** Explica detalhadamente por que a resposta do usuário na lição está certa ou errada (Estilo Duolingo Max) */
function generateLessonExplanation(ctx: AiLessonContext, profileId: ProfileId): AiResponsePayload {
  const p = PROFILES[profileId] ?? PROFILES.regina;
  const voice = PROFILE_COACH_VOICE[p.id];
  const isCorrect = ctx.verdict === "correct";

  const header = isCorrect
    ? `🎯 **Mandou muito bem! Por que você acertou em cheio:**`
    : `🧠 **Entendendo o erro sem drama (Juro Composto de Aprendizado):**`;

  const comparison =
    !isCorrect && ctx.userResponseText && ctx.correctAnswerText
      ? `\n- **O que você marcou:** *${ctx.userResponseText}*\n- **Por que a resposta certa é "${ctx.correctAnswerText}":** `
      : "\n";

  const breakdownBlock =
    ctx.breakdown && ctx.breakdown.length > 0
      ? "\n\n📐 **Passo a passo da conta:**\n" + ctx.breakdown.map((b) => `- ${b}`).join("\n")
      : "";

  const archetypeConnection: Record<ProfileId, string> = {
    regina:
      "Para o perfil **Regina George**, dominar esse conceito evita que a urgência artificial ou o parcelamento silencioso sequestrem seu limite!",
    peter:
      "Para o perfil **Peter Parker**, aplicar essa regra é o que garante que seu salário dure até o dia 30 sem sumir nos gastos fantasmas!",
    jordan:
      "Para o perfil **Jordan Belfort**, essa visão matemática separa quem especula na sorte de quem constrói patrimônio real com expectativa positiva!",
    julius:
      "Para o perfil **Julius Rock**, entender isso faz cada centavo poupado render acima da inflação com segurança e zero culpa!",
    hermione:
      "Para o perfil **Hermione Granger**, esse princípio acelera a bola de neve dos juros compostos rumo à independência financeira!",
  };

  return {
    provider: "finpop-engine",
    reply: [
      header,
      comparison + (ctx.explanation || "Essa decisão protege seu fluxo de caixa e evita armadilhas de juros."),
      breakdownBlock,
      "",
      `${voice.tipPrefix} ${archetypeConnection[p.id]}`,
    ]
      .filter(Boolean)
      .join("\n"),
    suggestions: [],
  };
}


export function generateLocalMentorResponse(payload: AiRequestPayload): AiResponsePayload {
  if (payload.diagnostic && payload.mode === "chat") {
    const experience = personalize(payload.profileId, payload.diagnostic, payload.xp);
    const q = (payload.message ?? "").trim().toLowerCase();
    const phase = payload.scores
      ? learningPlan(payload.diagnostic, {}, payload.scores).phases[0]
      : getPhase(PROFILES[payload.profileId]?.recommendedPhaseId ?? "fase-1");

    // Trata diretamente as perguntas sugeridas do perfil v2 com respostas distintas e personalizadas
    if (q.includes("missão prática") || q.includes("missao pratica")) {
      return {
        provider: "finpop-engine",
        reply: [
          `${experience.emoji} **Plano rápido para cumprir sua Missão Prática (${experience.name}):**`,
          "",
          `📌 **Sua missão de hoje:** *${experience.mission}*`,
          "",
          "Como tirar do papel em menos de 10 minutos:",
          `1. **Comece pequeno:** faça apenas a primeira ação concreta agora, sem esperar o momento perfeito.`,
          `2. **Proteja seu ponto de atenção:** vigie *${experience.warning.toLowerCase()}* enquanto executa.`,
          `3. **Marque no app:** ao concluir, marque o checklist em **Missões do Dia** e clique em **Resgatar** (+20 XP · +10 💎 e conta para sua Conquista do Multiverso!).`,
        ].join("\n"),
        suggestions: experience.suggestions,
      };
    }

    if (q.includes("hábitos") || q.includes("habitos") || q.includes("transformar meu perfil")) {
      return {
        provider: "finpop-engine",
        reply: [
          `${experience.emoji} **Transformando o arquétipo ${experience.archetype} em hábito:**`,
          "",
          `- **Use sua força a favor:** *${experience.strength}*.`,
          `- **Crie uma trava para seu ponto de atenção:** *${experience.warning}*.`,
          `- **Rotina de 5 minutos/semana:** automatize a separação do dinheiro no dia em que ele cai e revise o extrato todo domingo.`,
          `- **Próximo passo recomendado:** avance na **${phase.code} (${phase.title})** e teste o simulador de **${experience.simulator === "impulso" ? "Custo da Impulsividade" : "Poder do Tempo"}**.`,
        ].join("\n"),
        suggestions: experience.suggestions,
      };
    }

    if (q.includes("melhorar meu foco") || q.includes("como trabalhar")) {
      const secondaryMatch = experience.secondary.find((s) => q.includes(s.focus.toLowerCase()));
      const targetFocus = secondaryMatch ? secondaryMatch.focus : experience.focus;
      return {
        provider: "finpop-engine",
        reply: [
          `${experience.emoji} **Roteiro prático para ${targetFocus} (${experience.name}):**`,
          "",
          `1. **Diagnóstico claro:** seu perfil **${experience.archetype}** tem como ponto forte *${experience.strength.toLowerCase()}*, mas precisa de atenção redobrada com *${experience.warning.toLowerCase()}*.`,
          `2. **Ação imediata na Trilha:** comece pela **${phase.code} — ${phase.title}** (lições curtas de 2 minutos focadas nessa dor).`,
          `3. **Teste com números reais:** me mande aqui seu salário ou uma compra/meta em reais (ex.: *"Ganho R$ 1.800, como divido no 50-30-20?"* ou *"Quanto R$ 300/mês viram em 10 anos?"*) para montarmos sua simulação personalizada!`,
        ].join("\n"),
        suggestions: experience.suggestions,
      };
    }

    // Se for uma pergunta sobre tópico financeiro específico (50-30-20, cartão, bet, poupança, FIIs...),
    // reaproveita o cálculo preciso do motor especialista sem duplicar a missão nem vazar texto legado.
    const isSpecificTopic =
      /(50-30-20|50\/30\/20|orçamento|salário|bolsa|dividir|cartão|fatura|rotativo|parcela|48h|48 horas|impulso|bet|aposta|tigrinho|pirâmide|golpe|cripto|risco|poupança|cdb|cdi|selic|tesouro|reserva|fgc|culpa|viagem|fii|dividendo|aluguel|ação|ações|etf|carteira|anos|investir|fire)/.test(
        q,
      );

    if (!isSpecificTopic) {
      return {
        provider: "finpop-engine",
        reply: [
          `${experience.emoji} **Visão do FinBot para ${experience.name} (${experience.archetype}):**`,
          "",
          `- **Seu foco principal:** ${experience.focus}.`,
          `- **Seu potencial:** ${experience.strength}.`,
          `- **Ponto de atenção:** ${experience.warning}.`,
          `- **Fase prioritária na Trilha:** **${phase.code} — ${phase.title}**.`,
          `- **Missão prática de hoje:** *${experience.mission}*`,
          "",
          `Pode me perguntar com números reais (ex.: *"Ganho R$ 2.000, como dividir no 50-30-20?"*, *"Como sair do rotativo?"* ou *"Quanto R$ 300/mês viram em 10 anos?"*) que eu calculo na hora!`,
        ].join("\n"),
        suggestions: experience.suggestions,
      };
    }

    const result = generateLegacyMentorResponse(payload);
    let reply = result.reply;
    const legacy = PROFILES[payload.profileId] ?? PROFILES.regina;
    reply = reply
      .split(legacy.character)
      .join(experience.name)
      .split(legacy.archetype)
      .join(experience.archetype)
      .split(legacy.practicalMission)
      .join(experience.mission);
    for (const p of Object.values(PROFILES)) {
      reply = reply.split(PROFILE_COACH_VOICE[p.id].tipPrefix).join(`${experience.emoji} **FinBot (${experience.name}):**`);
    }
    return { ...result, reply, suggestions: experience.suggestions };
  }

  const result = generateLegacyMentorResponse(payload);
  if (!payload.diagnostic) return result;
  const experience = personalize(payload.profileId, payload.diagnostic, payload.xp);
  let reply = result.reply;
  const legacy = PROFILES[payload.profileId] ?? PROFILES.regina;
  reply = reply
    .split(legacy.character)
    .join(experience.name)
    .split(legacy.archetype)
    .join(experience.archetype)
    .split(legacy.practicalMission)
    .join(experience.mission);
  for (const p of Object.values(PROFILES)) {
    reply = reply.split(PROFILE_COACH_VOICE[p.id].tipPrefix).join(`${experience.emoji} **FinBot (${experience.name}):**`);
  }
  return { ...result, reply, suggestions: [] };
}
