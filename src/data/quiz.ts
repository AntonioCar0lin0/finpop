import type { QuizQuestion } from "@/lib/types";

export const QUIZ: QuizQuestion[] = [
  {
    id: "q1",
    emoji: "💸",
    question: "Caiu o salário ou bolsa do estágio na sexta-feira. Qual é o seu primeiro movimento?",
    options: [
      { profile: "regina", text: "Já chamo a galera pra sair e fecho o carrinho de compras que estava esperando na Shopee/Shein." },
      { profile: "peter", text: "Pago a fatura e os boletos e fico sem entender como sobrou tão pouco pro resto do mês." },
      { profile: "julius", text: "Tranco tudo na poupança e fico em casa comendo miojo pra não gastar um centavo." },
      { profile: "jordan", text: "Coloco uma parte numa Bet esportiva ou criptomoeda nova pra tentar dobrar no fim de semana." },
      { profile: "hermione", text: "Separo primeiro a meta de investimento do mês, pago as contas e deixo o resto livre pro lazer." },
    ],
  },
  {
    id: "q2",
    emoji: "📱",
    question: "Se o seu celular quebrasse hoje e o conserto custasse R$ 800, o que aconteceria?",
    options: [
      { profile: "regina", text: "Aproveitava a desculpa e parcelava um modelo novo em 12x no cartão!" },
      { profile: "peter", text: "Teria que pedir socorro aos pais ou parcelar o conserto com juros no cartão." },
      { profile: "julius", text: "Eu tenho o dinheiro guardado, mas passaria a semana inteira sofrendo por ter tirado da conta." },
      { profile: "jordan", text: "Tentaria fazer alguma operação rápida ou aposta na internet essa semana para cobrir o furo." },
      { profile: "hermione", text: "Usaria minha Reserva de Emergência sem estresse e reporia o valor nos meses seguintes." },
    ],
  },
  {
    id: "q3",
    emoji: "💳",
    question: "Como é a sua relação real com a fatura do cartão de crédito?",
    options: [
      { profile: "regina", text: "É um filme de suspense: só abro no dia do vencimento e às vezes pago o mínimo ou parcelo." },
      { profile: "peter", text: "Eu tento controlar, mas os pequenos gastos de R$ 25 no iFood e Uber viram um monstro no fim do mês." },
      { profile: "julius", text: "Cartão de crédito é armadilha! Só compro à vista no Pix ou débito se tiver desconto." },
      { profile: "jordan", text: "Uso o limite para entrar em oportunidades de \"renda extra\" ou cursos de enriquecimento rápido." },
      { profile: "hermione", text: "Concentro meus gastos nele para acumular cashback/pontos, mas o dinheiro da fatura já está separado rendendo." },
    ],
  },
  {
    id: "q4",
    emoji: "📲",
    question: "Você vê um vídeo no TikTok/Instagram: \"Como ganhar R$ 300 por dia pelo celular sem experiência\". Sua reação:",
    options: [
      { profile: "regina", text: "Pulo na hora, meu algoritmo só me mostra moda, viagens, gastronomia e lifestyle." },
      { profile: "peter", text: "Salvo nos favoritos para \"ver depois\" porque estou cheio de trabalho, mas nunca abro." },
      { profile: "julius", text: "Fecho imediatamente. Sei que ninguém distribui dinheiro fácil." },
      { profile: "jordan", text: "Clico no link da bio! Vai que eu descobri a onda antes de todo mundo?" },
      { profile: "hermione", text: "Já identifico os gatilhos de pirâmide financeira ou venda de curso disfarçada." },
    ],
  },
  {
    id: "q5",
    emoji: "🔎",
    question: "Você sabe exatamente para onde foi o seu dinheiro nos últimos 30 dias?",
    options: [
      { profile: "regina", text: "Não faço ideia, mas sei que me diverti (e minhas compras chegaram!)." },
      { profile: "peter", text: "Sei o valor das contas fixas; o resto evaporou em lanches e saídas que nem lembro." },
      { profile: "julius", text: "Sei cada centavo de cor porque quase não abri a carteira." },
      { profile: "jordan", text: "Não fico anotando gasto pequeno, meu foco é dar uma tacada certeira para ganhar alto." },
      { profile: "hermione", text: "Sim, acompanho tudo categorizado pelo app ou planilha mensal." },
    ],
  },
  {
    id: "q6",
    emoji: "🏦",
    question: "Onde está guardado o dinheiro que você tem hoje?",
    options: [
      { profile: "regina", text: "Que dinheiro guardado? Meu patrimônio atual são meus looks e eletrônicos." },
      { profile: "peter", text: "Fica misturado na conta corrente mesmo... enquanto dura até o dia 20." },
      { profile: "julius", text: "Na Caderneta de Poupança tradicional ou parado na conta, onde ninguém mexe." },
      { profile: "jordan", text: "Em casas de apostas, criptomoedas voláteis ou projetos de alto risco." },
      { profile: "hermione", text: "Dividido entre Reserva de Emergência (100% CDI / Tesouro Selic) e ativos de longo prazo." },
    ],
  },
  {
    id: "q7",
    emoji: "🎯",
    question: "Qual é o seu maior objetivo financeiro para os próximos 12 meses?",
    options: [
      { profile: "regina", text: "Quitar as parcelas do cartão para voltar a ter limite livre sem sufoco." },
      { profile: "peter", text: "Fazer meu salário durar até o dia 30 sem precisar pedir dinheiro emprestado." },
      { profile: "julius", text: "Perder o medo de investir fora da poupança e conseguir viajar sem culpa." },
      { profile: "jordan", text: "Multiplicar meu dinheiro por 10x o mais rápido possível." },
      { profile: "hermione", text: "Aumentar meus aportes mensais e receber meus primeiros dividendos recorrentes." },
    ],
  },
];
