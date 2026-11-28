import type { Profile, ProfileId } from "@/lib/types";

/** Limiares de XP para a evolução do avatar (3 níveis por arquétipo) */
export const EVOLUTION_XP = [0, 250, 600] as const;

const levels = (titles: [string, string, string]) =>
  titles.map((title, i) => ({ level: i + 1, title, minXp: EVOLUTION_XP[i] }));

export const PROFILES: Record<ProfileId, Profile> = {
  regina: {
    id: "regina",
    archetype: "O Ostentador Impulsivo",
    character: "Regina George",
    altCharacter: "Becky Bloom",
    source: "Meninas Malvadas",
    emoji: "👑",
    tagline: "Nas quartas usamos rosa... e estouramos o limite do cartão!",
    diagnosis:
      "Compra por dopamina, status ou tédio. Trata o limite do cartão de crédito como extensão do salário e acumula parcelamentos supérfluos.",
    color: "#EC4899",
    colorDark: "#BE185D",
    gradient: ["#EC4899", "#F472B6"],
    recommendedPhaseId: "fase-1",
    axisLabel: "Impulso",
    evolution: levels(["Rainha da Fatura Mínima", "Consciente do Pix", "Investidora de Beverly Hills"]),
    strengths: [
      "Sabe aproveitar a vida e valoriza experiências",
      "Ótima rede social — oportunidades surgem do networking",
      "Decide rápido (energia que pode virar aporte automático)",
    ],
    blindSpots: [
      "Confunde limite do cartão com renda disponível",
      "Parcelas pequenas empilhadas sequestram o salário futuro",
      "Urgência artificial (\"só hoje!\") desliga o racional",
    ],
    practicalMission: "Apagar o cartão salvo de 1 app de compras ou delivery",
  },
  peter: {
    id: "peter",
    archetype: "O Sobrevivente do Fim do Mês",
    character: "Peter Parker",
    altCharacter: "Homem-Aranha",
    source: "Marvel",
    emoji: "🕷️",
    tagline: "Grandes boletos trazem grandes desesperos no dia 15!",
    diagnosis:
      "Trabalha ou faz estágio e não ostenta luxo, mas não tem controle de fluxo de caixa. O dinheiro desaparece em \"gastos fantasmas\" (delivery, Uber, lanches).",
    color: "#3B82F6",
    colorDark: "#1D4ED8",
    gradient: ["#3B82F6", "#EF4444"],
    recommendedPhaseId: "fase-2",
    axisLabel: "Caos no Caixa",
    evolution: levels(["Estagiário Sem Troco", "Mestre do Orçamento", "Vingador Patrimonial"]),
    strengths: [
      "Responsável: paga as contas fixas em dia",
      "Não ostenta — consumo de baixo status",
      "Já tem renda própria (estágio/CLT/freela)",
    ],
    blindSpots: [
      "Gastos de R$ 20–30 parecem inofensivos, mas somam milhares por ano",
      "Não sabe para onde vai o dinheiro depois das contas fixas",
      "Guarda só \"o que sobra\" — e nunca sobra",
    ],
    practicalMission: "Anotar todos os gastos de hoje (até o cafezinho)",
  },
  jordan: {
    id: "jordan",
    archetype: "O Iludido do Dinheiro Fácil",
    character: "Jordan Belfort",
    altCharacter: "Michael Scott",
    source: "O Lobo de Wall Street",
    emoji: "🐺",
    tagline: "Pra que poupar R$ 100 se essa Bet ou Cripto meme pode dobrar até domingo?",
    diagnosis:
      "Tem ambição, mas confunde investimento com aposta. Vulnerável a promessas de enriquecimento rápido, influenciadores duvidosos, bets e day trade sem ter reserva.",
    color: "#F59E0B",
    colorDark: "#B45309",
    gradient: ["#F59E0B", "#FBBF24"],
    recommendedPhaseId: "fase-2-5",
    axisLabel: "Apetite a Risco",
    evolution: levels(["Apostador de Fórum", "Detector de Pirâmide", "Tubarão do Longo Prazo"]),
    strengths: [
      "Ambição e vontade real de multiplicar patrimônio",
      "Interesse genuíno por mercado financeiro",
      "Tolerância a risco (útil quando bem dosada no longo prazo)",
    ],
    blindSpots: [
      "Aposta com esperança matemática negativa (a casa sempre ganha)",
      "Pula a reserva de emergência e vai direto ao risco",
      "Acredita em \"retorno garantido\" de gurus e pirâmides",
    ],
    practicalMission: "Ativar o limite de depósito (ou autoexclusão) em 1 app de apostas",
  },
  julius: {
    id: "julius",
    archetype: "O Pão-Duro Ansioso",
    character: "Julius Rock",
    altCharacter: "Tio Patinhas",
    source: "Todo Mundo Odeia o Chris",
    emoji: "🧮",
    tagline: "Se eu não comprar nada, o desconto é maior (mas a inflação come minha poupança)!",
    diagnosis:
      "Tem pavor de gastar e guarda cada centavo, mas deixa o dinheiro perdendo para a inflação na Poupança ou conta parada, sentindo culpa até ao curtir a vida.",
    color: "#10B981",
    colorDark: "#047857",
    gradient: ["#10B981", "#34D399"],
    recommendedPhaseId: "fase-3",
    axisLabel: "Aversão a Gastar",
    evolution: levels(["Guardião do Colchão", "Domador da Selic", "Magnata Equilibrado"]),
    strengths: [
      "Disciplina de poupança invejável",
      "Imune a golpes e promessas de dinheiro fácil",
      "Sabe exatamente quanto gasta",
    ],
    blindSpots: [
      "Poupança rende abaixo da inflação real — o dinheiro encolhe",
      "Medo de investir mantém tudo em conta parada",
      "Culpa ao gastar com lazer gera ansiedade e burnout financeiro",
    ],
    practicalMission: "Simular quanto seu dinheiro da poupança renderia em 100% do CDI",
  },
  hermione: {
    id: "hermione",
    archetype: "O Estrategista Iniciante",
    character: "Hermione Granger",
    altCharacter: "Tony Stark",
    source: "Harry Potter",
    emoji: "📚",
    tagline: "É Juros Com-POS-tos, não Juros Rotativos!",
    diagnosis:
      "Já controla os gastos, não tem dívidas e possui reserva de emergência básica. Precisa aprender a diversificar em Renda Variável (FIIs, Ações, ETFs) e multiplicar patrimônio.",
    color: "#8B5CF6",
    colorDark: "#6D28D9",
    gradient: ["#8B5CF6", "#A78BFA"],
    recommendedPhaseId: "fase-4",
    axisLabel: "Estratégia",
    evolution: levels(["Monitora do Orçamento", "Bruxa dos Dividendos", "Arquiteta da Liberdade (FIRE)"]),
    strengths: [
      "Orçamento categorizado e sob controle",
      "Reserva de emergência em renda fixa líquida",
      "Identifica golpes e gatilhos de pirâmide",
    ],
    blindSpots: [
      "Excesso de conservadorismo pode limitar o crescimento",
      "Ainda não diversifica em renda variável e ativos globais",
      "Paralisia por análise: estuda demais, aporta de menos",
    ],
    practicalMission: "Programar um aporte automático mensal para o dia seguinte ao salário",
  },
};

export const PROFILE_LIST: Profile[] = Object.values(PROFILES);

/**
 * Respostas pré-definidas usadas pelo Modo Apresentação Acadêmica.
 * Regina e Peter incluem 1 resposta "jordan" para demonstrar a Regra Híbrida (alerta na Fase 2.5).
 */
export const DEMO_ANSWERS: Record<ProfileId, ProfileId[]> = {
  regina: ["regina", "regina", "regina", "jordan", "regina", "regina", "regina"],
  peter: ["peter", "peter", "peter", "jordan", "peter", "peter", "regina"],
  jordan: ["jordan", "jordan", "regina", "jordan", "jordan", "jordan", "jordan"],
  julius: ["julius", "julius", "julius", "julius", "julius", "julius", "hermione"],
  hermione: ["hermione", "hermione", "hermione", "hermione", "hermione", "julius", "hermione"],
};

export function getEvolution(profile: Profile, xp: number) {
  let current = profile.evolution[0];
  for (const lvl of profile.evolution) if (xp >= lvl.minXp) current = lvl;
  const next = profile.evolution.find((l) => l.minXp > xp) ?? null;
  const progress = next
    ? ((xp - current.minXp) / (next.minXp - current.minXp)) * 100
    : 100;
  return { current, next, progress: Math.max(0, Math.min(100, progress)) };
}
