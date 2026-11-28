import type { Lesson, Phase, PhaseId } from "@/lib/types";

/**
 * Currículo FinPop — 5 fases × (3 lições + 1 chefão).
 * Valores e taxas são premissas educacionais (referência Brasil, 2025–2026).
 */
export const CURRICULUM: Phase[] = [
  // ════════════════════════════════════════════════════════════
  // FASE 1 — Regina George
  // ════════════════════════════════════════════════════════════
  {
    id: "fase-1",
    code: "Fase 1",
    title: "Detox de Consumo & Domando o Cartão",
    subtitle: "Pare de comprar por dopamina e coloque o cartão na coleira.",
    emoji: "🛍️",
    target: "regina",
    color: "#EC4899",
    colorDark: "#BE185D",
    lessons: [
      {
        id: "1-1",
        code: "1.1",
        title: "O Efeito Dopamina & A Regra das 48 Horas",
        description: "Por que o \"só hoje\" sequestra seu cérebro — e como desarmar.",
        kind: "lesson",
        exercises: [
          {
            id: "1-1-a",
            type: "MULTIPLE_CHOICE_DILEMMA",
            emoji: "⏰",
            context:
              "São 23h30. Chega uma notificação: \"40% OFF SÓ HOJE! Restam 3 unidades\" — num tênis que você nem estava procurando.",
            prompt: "Qual é a atitude mais inteligente?",
            options: [
              { id: "a", text: "Comprar agora: 40% de desconto é dinheiro economizado." },
              { id: "b", text: "Colocar no carrinho, fechar o app e aplicar a Regra das 48 horas." },
              { id: "c", text: "Comprar parcelado em 10x para não pesar." },
              { id: "d", text: "Mandar o link para as amigas e decidir em grupo agora." },
            ],
            correctId: "b",
            explanation:
              "Urgência artificial (contador, \"últimas unidades\") ativa o sistema límbico e reduz o controle do córtex pré-frontal. Esperar 48h deixa o pico de dopamina passar: se o desejo sumir, você economizou 100%, não 40%.",
          },
          {
            id: "1-1-b",
            type: "MYTH_OR_TRUTH",
            emoji: "💳",
            prompt: "Mito ou verdade?",
            statement: "Parcelar em 10x sem juros significa que a compra não afeta meu orçamento.",
            isTruth: false,
            explanation:
              "MITO. Cada parcela compromete sua renda futura. Cinco compras de \"só R$ 89\" viram R$ 445 fixos por mês — e eliminam sua margem de segurança para imprevistos.",
          },
          {
            id: "1-1-c",
            type: "MULTIPLE_CHOICE_DILEMMA",
            emoji: "🧠",
            context: "Você está entediado no ônibus e abre o app de compras \"só pra olhar\".",
            prompt: "Qual gatilho emocional está agindo aqui?",
            options: [
              { id: "a", text: "Necessidade real de um produto." },
              { id: "b", text: "Compra por tédio — busca de dopamina rápida." },
              { id: "c", text: "Planejamento financeiro de longo prazo." },
            ],
            correctId: "b",
            explanation:
              "Rolar vitrines por tédio é uma busca de recompensa rápida. Trocar o hábito (ouvir um podcast, ler) ou remover o app da tela inicial cria fricção e quebra o ciclo.",
          },
        ],
      },
      {
        id: "1-2",
        code: "1.2",
        title: "O Monstro do Rotativo (400% ao ano)",
        description: "O que acontece quando você paga só o mínimo da fatura.",
        kind: "lesson",
        exercises: [
          {
            id: "1-2-a",
            type: "IMPACT_CALCULATOR_CHOICE",
            emoji: "🧾",
            context:
              "Sua fatura veio de R$ 1.000. Você paga só o mínimo (R$ 150). Os R$ 850 restantes entram no rotativo a ~14% ao mês (≈ 380–400% ao ano).",
            prompt: "Sem nenhum teto legal e sem novos pagamentos, quanto viraria esse saldo em 12 meses?",
            givens: [
              { label: "Saldo no rotativo", value: "R$ 850" },
              { label: "Juros mensais", value: "~14% a.m." },
              { label: "Prazo", value: "12 meses" },
            ],
            options: [
              { id: "a", text: "≈ R$ 970" },
              { id: "b", text: "≈ R$ 2.280" },
              { id: "c", text: "≈ R$ 4.100" },
            ],
            correctId: "c",
            breakdown: [
              "Juros compostos: R$ 850 × (1,14)¹² ≈ R$ 850 × 4,82",
              "Resultado ≈ R$ 4.095 — quase 5x a dívida original!",
              "Desde 2024, a lei limita juros + encargos do rotativo a 100% do valor original — mas a dívida ainda pode DOBRAR.",
            ],
            explanation:
              "Juros compostos trabalhando CONTRA você. O rotativo é a linha de crédito mais cara do Brasil. A saída: pagar o total, ou negociar um parcelamento com juros menores e cortar o uso do cartão na raiz.",
          },
          {
            id: "1-2-b",
            type: "MYTH_OR_TRUTH",
            emoji: "📉",
            prompt: "Mito ou verdade?",
            statement: "Pagar o mínimo da fatura é uma forma segura de ganhar tempo sem consequências.",
            isTruth: false,
            explanation:
              "MITO. O restante vira rotativo, com os juros mais altos do mercado, e após 30 dias o banco precisa migrar a dívida para um parcelamento — que ainda cobra juros elevados.",
          },
          {
            id: "1-2-c",
            type: "MULTIPLE_CHOICE_DILEMMA",
            emoji: "🛟",
            context: "Você já está no rotativo com R$ 1.200 e tem R$ 500 numa conta parada.",
            prompt: "Qual a melhor estratégia?",
            options: [
              { id: "a", text: "Manter os R$ 500 guardados e continuar pagando o mínimo." },
              { id: "b", text: "Usar os R$ 500 para abater a dívida e negociar o restante com juros menores." },
              { id: "c", text: "Pegar outro cartão para pagar o primeiro." },
            ],
            correctId: "b",
            explanation:
              "Nenhum investimento seguro rende 14% ao mês. Abater dívida cara é o \"investimento\" com maior retorno garantido que existe. Trocar dívida cara por mais barata (portabilidade/negociação) também ajuda.",
          },
        ],
      },
      {
        id: "1-3",
        code: "1.3",
        title: "Limite Não é Salário",
        description: "Separe o que é seu do que é emprestado pelo banco.",
        kind: "lesson",
        exercises: [
          {
            id: "1-3-a",
            type: "IMPACT_CALCULATOR_CHOICE",
            emoji: "🧮",
            context: "Seu salário é R$ 2.000. Você tem 4 compras parceladas: R$ 120 + R$ 89 + R$ 150 + R$ 61 por mês.",
            prompt: "Que fatia da sua renda já está comprometida antes do mês começar?",
            givens: [
              { label: "Renda", value: "R$ 2.000" },
              { label: "Parcelas", value: "R$ 420/mês" },
            ],
            options: [
              { id: "a", text: "≈ 8%" },
              { id: "b", text: "≈ 21%" },
              { id: "c", text: "≈ 42%" },
            ],
            correctId: "b",
            breakdown: ["120 + 89 + 150 + 61 = R$ 420", "R$ 420 ÷ R$ 2.000 = 21% da renda já tem dono"],
            explanation:
              "Mais de 1/5 do salário já foi gasto no passado. Uma boa regra: parcelas de consumo não devem passar de 10% da renda.",
          },
          {
            id: "1-3-b",
            type: "MYTH_OR_TRUTH",
            emoji: "🏦",
            prompt: "Mito ou verdade?",
            statement: "Se o banco aumentou meu limite, é porque minha renda comporta gastar mais.",
            isTruth: false,
            explanation:
              "MITO. O limite é uma estratégia de crédito do banco — ele lucra quando você se endivida. Seu limite real é o seu orçamento, não o número do app.",
          },
        ],
      },
      {
        id: "1-boss",
        code: "🏆",
        title: "Chefão: Faxina de Fricção Digital",
        description: "Monte o kit anti-impulso definitivo.",
        kind: "boss",
        exercises: [
          {
            id: "1-boss-a",
            type: "BOSS_SCENARIO",
            variant: "multi",
            emoji: "🧹",
            context:
              "Regina está decidida a parar de comprar por impulso. Ela precisa criar FRICÇÃO entre o desejo e o botão \"comprar\".",
            prompt: "Selecione as 3 ações que realmente estancam as compras por impulso:",
            options: [
              { id: "a", text: "Apagar o cartão salvo nos apps de compra e delivery" },
              { id: "b", text: "Pedir aumento de limite para ter \"folga\"" },
              { id: "c", text: "Cancelar assinaturas fantasmas que você não usa" },
              { id: "d", text: "Definir um limite diário/por compra no app do banco" },
              { id: "e", text: "Ativar notificações de promoções relâmpago" },
            ],
            correctIds: ["a", "c", "d"],
            explanation:
              "Fricção funciona! Ter que digitar o cartão de novo dá tempo para o racional agir; cancelar assinaturas estanca vazamentos recorrentes; e o limite diário cria uma trava automática.",
          },
          {
            id: "1-boss-b",
            type: "BOSS_SCENARIO",
            variant: "single",
            emoji: "📅",
            context: "Regina tem R$ 600/mês livres e 3 desejos: bolsa (R$ 450), show (R$ 300) e skincare (R$ 120).",
            prompt: "Qual plano respeita o orçamento SEM recorrer ao cartão?",
            options: [
              { id: "a", text: "Comprar tudo agora parcelado em 6x" },
              { id: "b", text: "Show + skincare este mês (R$ 420) e juntar para a bolsa no próximo" },
              { id: "c", text: "Bolsa + show agora, pagando o mínimo da fatura" },
            ],
            correctIds: ["b"],
            explanation:
              "Priorizar e planejar no tempo é o oposto do impulso. Comprar à vista com dinheiro já existente mantém o cartão como ferramenta, não como dívida.",
          },
          {
            id: "1-boss-c",
            type: "MYTH_OR_TRUTH",
            emoji: "👠",
            prompt: "Mito ou verdade?",
            statement: "Deixar de seguir perfis de \"recebidinhos\" e haul reduz meus gastos por impulso.",
            isTruth: true,
            explanation:
              "VERDADE. O feed é uma vitrine 24h. Reduzir a exposição a gatilhos de consumo é uma das estratégias mais eficazes de detox.",
          },
        ],
      },
    ],
  },

  // ════════════════════════════════════════════════════════════
  // FASE 2 — Peter Parker
  // ════════════════════════════════════════════════════════════
  {
    id: "fase-2",
    code: "Fase 2",
    title: "Mapa do Dinheiro & Orçamento 50-30-20",
    subtitle: "Descubra para onde o dinheiro vai — e faça ele durar até o dia 30.",
    emoji: "🕸️",
    target: "peter",
    color: "#3B82F6",
    colorDark: "#1D4ED8",
    lessons: [
      {
        id: "2-1",
        code: "2.1",
        title: "Caça aos Gastos Fantasmas",
        description: "Os R$ 28 que viram milhares no fim do ano.",
        kind: "lesson",
        exercises: [
          {
            id: "2-1-a",
            type: "IMPACT_CALCULATOR_CHOICE",
            emoji: "👻",
            context: "Peter gasta R$ 28 com delivery, café ou Uber, 4 vezes por semana. \"É pouquinho\", ele diz.",
            prompt: "Quanto isso custa em 1 ano?",
            givens: [
              { label: "Gasto por vez", value: "R$ 28" },
              { label: "Frequência", value: "4x por semana" },
              { label: "Semanas no ano", value: "52" },
            ],
            options: [
              { id: "a", text: "R$ 1.344" },
              { id: "b", text: "R$ 5.824" },
              { id: "c", text: "R$ 2.912" },
            ],
            correctId: "b",
            breakdown: [
              "R$ 28 × 4 = R$ 112 por semana",
              "R$ 112 × 52 semanas = R$ 5.824 por ano",
              "Isso é quase 4 bolsas de estágio de R$ 1.500 inteiras!",
            ],
            explanation:
              "Gastos fantasmas não aparecem como \"grandes compras\", por isso passam despercebidos. Não precisa cortar tudo: cortar metade já libera ~R$ 2.900 por ano.",
          },
          {
            id: "2-1-b",
            type: "MULTIPLE_CHOICE_DILEMMA",
            emoji: "🔍",
            context: "Peter quer descobrir para onde foi o dinheiro no último mês.",
            prompt: "Qual é o primeiro passo mais eficaz?",
            options: [
              { id: "a", text: "Tentar lembrar de cabeça os gastos do mês" },
              { id: "b", text: "Exportar o extrato do banco/cartão e categorizar cada gasto" },
              { id: "c", text: "Esperar o próximo mês para começar do zero" },
            ],
            correctId: "b",
            explanation:
              "A memória mente — especialmente sobre gastos pequenos. O extrato é a verdade. Categorizar (moradia, transporte, comida, rolê) revela os vazamentos.",
          },
          {
            id: "2-1-c",
            type: "MYTH_OR_TRUTH",
            emoji: "☕",
            prompt: "Mito ou verdade?",
            statement: "Para organizar as finanças, preciso cortar 100% dos pequenos prazeres.",
            isTruth: false,
            explanation:
              "MITO. Orçamento radical não dura. O segredo é decidir CONSCIENTEMENTE quanto vai para prazeres — e respeitar esse teto.",
          },
        ],
      },
      {
        id: "2-2",
        code: "2.2",
        title: "A Regra 50-30-20 Adaptada para Jovens",
        description: "Essenciais, estilo de vida e futuro — em proporção.",
        kind: "lesson",
        exercises: [
          {
            id: "2-2-a",
            type: "IMPACT_CALCULATOR_CHOICE",
            emoji: "🥧",
            context: "Seu salário/bolsa líquido é de R$ 1.800. Aplique a regra 50-30-20.",
            prompt: "Qual é a divisão correta?",
            givens: [
              { label: "Renda líquida", value: "R$ 1.800" },
              { label: "Regra", value: "50% · 30% · 20%" },
            ],
            options: [
              { id: "a", text: "Essenciais R$ 900 · Rolês R$ 540 · Futuro R$ 360" },
              { id: "b", text: "Essenciais R$ 540 · Rolês R$ 900 · Futuro R$ 360" },
              { id: "c", text: "Essenciais R$ 1.000 · Rolês R$ 600 · Futuro R$ 200" },
            ],
            correctId: "a",
            breakdown: [
              "50% Essenciais (moradia, transporte, mercado): R$ 900",
              "30% Estilo de vida (rolês, streaming, delivery): R$ 540",
              "20% Futuro (reserva e investimentos): R$ 360",
            ],
            explanation:
              "A regra é um ponto de partida. Morando com os pais? Dá para inverter para 30-30-40 e acelerar a reserva!",
          },
          {
            id: "2-2-b",
            type: "MULTIPLE_CHOICE_DILEMMA",
            emoji: "🏷️",
            prompt: "Em qual categoria entra a assinatura de streaming de música?",
            options: [
              { id: "a", text: "Essenciais (50%)" },
              { id: "b", text: "Estilo de vida (30%)" },
              { id: "c", text: "Futuro (20%)" },
            ],
            correctId: "b",
            explanation:
              "Essencial é o que você precisa para viver e trabalhar (moradia, transporte, alimentação básica, saúde). Streaming é ótimo — mas é estilo de vida.",
          },
          {
            id: "2-2-c",
            type: "MULTIPLE_CHOICE_DILEMMA",
            emoji: "🚌",
            context: "O transporte para o estágio custa R$ 220/mês.",
            prompt: "Onde ele deve ser classificado?",
            options: [
              { id: "a", text: "Essenciais (50%)" },
              { id: "b", text: "Estilo de vida (30%)" },
              { id: "c", text: "Pode ser ignorado no orçamento" },
            ],
            correctId: "a",
            explanation: "Transporte para trabalhar/estudar é um custo essencial: sem ele, você não gera renda.",
          },
        ],
      },
      {
        id: "2-3",
        code: "2.3",
        title: "Pague-se Primeiro",
        description: "Por que \"guardar o que sobrar\" nunca funciona.",
        kind: "lesson",
        exercises: [
          {
            id: "2-3-a",
            type: "MYTH_OR_TRUTH",
            emoji: "🗓️",
            prompt: "Mito ou verdade?",
            statement: "Guardar dinheiro é separar o que sobrar no dia 30.",
            isTruth: false,
            explanation:
              "MITO. Nunca sobra — os gastos se expandem até ocupar todo o dinheiro disponível (Lei de Parkinson). A transferência para a caixinha deve ser AUTOMÁTICA, logo no dia 5 (ou no dia do pagamento).",
          },
          {
            id: "2-3-b",
            type: "MULTIPLE_CHOICE_DILEMMA",
            emoji: "🤖",
            context: "Peter recebe a bolsa todo dia 5.",
            prompt: "Qual configuração aplica o \"Pague-se Primeiro\"?",
            options: [
              { id: "a", text: "Transferência automática de 20% para uma caixinha no dia 5" },
              { id: "b", text: "Transferir manualmente no fim do mês, se lembrar" },
              { id: "c", text: "Guardar só em meses \"bons\"" },
            ],
            correctId: "a",
            explanation:
              "Automatizar remove a força de vontade da equação. Você aprende a viver com os 80% restantes — e nem sente falta.",
          },
          {
            id: "2-3-c",
            type: "IMPACT_CALCULATOR_CHOICE",
            emoji: "📈",
            context: "Peter automatiza R$ 200 por mês numa caixinha que rende 100% do CDI (~0,85% ao mês).",
            prompt: "Aproximadamente quanto ele terá em 12 meses?",
            givens: [
              { label: "Aporte mensal", value: "R$ 200" },
              { label: "Rendimento", value: "~0,85% a.m." },
            ],
            options: [
              { id: "a", text: "≈ R$ 2.400" },
              { id: "b", text: "≈ R$ 2.535" },
              { id: "c", text: "≈ R$ 3.200" },
            ],
            correctId: "b",
            breakdown: [
              "Total aportado: R$ 200 × 12 = R$ 2.400",
              "Juros compostos sobre os aportes: ≈ R$ 135",
              "Saldo final ≈ R$ 2.535 (antes do IR)",
            ],
            explanation:
              "No primeiro ano, o hábito importa mais que os juros. Com o tempo, os juros passam a trabalhar tanto quanto você.",
          },
        ],
      },
      {
        id: "2-boss",
        code: "🏆",
        title: "Chefão: O Teto Semanal do Rolê",
        description: "Um orçamento à prova de dia 15.",
        kind: "boss",
        exercises: [
          {
            id: "2-boss-a",
            type: "IMPACT_CALCULATOR_CHOICE",
            emoji: "🕷️",
            context: "Dos R$ 540 mensais de estilo de vida, Peter quer um \"teto semanal\" para nunca zerar no dia 15.",
            prompt: "Qual é o teto semanal do rolê (considerando ~4,3 semanas no mês)?",
            givens: [
              { label: "Verba mensal de rolê", value: "R$ 540" },
              { label: "Semanas/mês", value: "~4,3" },
            ],
            options: [
              { id: "a", text: "≈ R$ 125 por semana" },
              { id: "b", text: "≈ R$ 270 por semana" },
              { id: "c", text: "≈ R$ 180 por semana" },
            ],
            correctId: "a",
            breakdown: ["R$ 540 ÷ 4,3 ≈ R$ 125,58", "Arredondando para baixo: R$ 125/semana"],
            explanation:
              "Dividir em semanas transforma um número abstrato em uma regra fácil: se o teto da semana acabou, o próximo rolê espera segunda-feira.",
          },
          {
            id: "2-boss-b",
            type: "BOSS_SCENARIO",
            variant: "multi",
            emoji: "🛡️",
            context: "Monte o sistema de orçamento à prova de falhas do Peter.",
            prompt: "Selecione as 3 peças essenciais:",
            options: [
              { id: "a", text: "Conta/cartão separado só para o rolê, recarregado toda segunda" },
              { id: "b", text: "Transferência automática do futuro (20%) no dia do pagamento" },
              { id: "c", text: "Usar o cheque especial quando o teto acabar" },
              { id: "d", text: "Revisão de 10 minutos no domingo para ajustar a semana" },
              { id: "e", text: "Não anotar nada para não ficar ansioso" },
            ],
            correctIds: ["a", "b", "d"],
            explanation:
              "Separar contas cria limites físicos, automatizar protege o futuro e a revisão semanal permite corrigir a rota antes do desastre.",
          },
          {
            id: "2-boss-c",
            type: "MYTH_OR_TRUTH",
            emoji: "🏧",
            prompt: "Mito ou verdade?",
            statement: "O cheque especial é uma extensão segura do salário para emergências do mês.",
            isTruth: false,
            explanation:
              "MITO. O cheque especial tem juros altíssimos (limitados por lei a 8% ao mês — ainda cerca de 150% ao ano). Emergência se resolve com reserva, não com crédito caro.",
          },
        ],
      },
    ],
  },

  // ════════════════════════════════════════════════════════════
  // FASE 2.5 — Jordan Belfort (Trilha Especial)
  // ════════════════════════════════════════════════════════════
  {
    id: "fase-2-5",
    code: "Fase 2.5",
    title: "Blindagem Anti-Golpe & Matemática do Risco",
    subtitle: "Trilha especial: aposta não é investimento.",
    emoji: "🚨",
    target: "jordan",
    color: "#F59E0B",
    colorDark: "#B45309",
    special: true,
    lessons: [
      {
        id: "e-1",
        code: "E.1",
        title: "Matemática das Bets vs. Investimentos",
        description: "Esperança negativa x soma positiva.",
        kind: "lesson",
        exercises: [
          {
            id: "e-1-a",
            type: "MULTIPLE_CHOICE_DILEMMA",
            emoji: "🎰",
            context:
              "Nas apostas esportivas e jogos online, as odds embutem uma margem para a casa (house edge). Já no mercado produtivo, empresas geram lucro e títulos pagam juros.",
            prompt: "Qual frase descreve corretamente a diferença?",
            options: [
              { id: "a", text: "Apostas têm esperança matemática negativa; investimentos produtivos têm soma positiva no longo prazo." },
              { id: "b", text: "Os dois são iguais: depende só da sorte do dia." },
              { id: "c", text: "Apostas são melhores porque o retorno é mais rápido." },
            ],
            correctId: "a",
            explanation:
              "Na média, para cada R$ 100 apostados, a casa fica com uma fatia garantida. Ações e títulos públicos crescem junto com a economia: o ganho de um não precisa ser a perda do outro.",
          },
          {
            id: "e-1-b",
            type: "IMPACT_CALCULATOR_CHOICE",
            emoji: "🪙",
            context: "Uma aposta \"cara ou coroa\" paga 1,90x (e não 2,00x). Você aposta R$ 10.",
            prompt: "Qual é o resultado ESPERADO por aposta, na média?",
            givens: [
              { label: "Chance de ganhar", value: "50%" },
              { label: "Prêmio se ganhar", value: "R$ 19,00" },
              { label: "Aposta", value: "R$ 10,00" },
            ],
            options: [
              { id: "a", text: "Ganho de R$ 0,50" },
              { id: "b", text: "Zero a zero" },
              { id: "c", text: "Perda de R$ 0,50" },
            ],
            correctId: "c",
            breakdown: [
              "Valor esperado = 50% × R$ 19 = R$ 9,50",
              "R$ 9,50 − R$ 10 apostados = −R$ 0,50",
              "−5% por rodada: quanto mais você joga, mais certo é perder",
            ],
            explanation:
              "Essa é a esperança matemática negativa. Em 100 apostas de R$ 10, a expectativa é perder ~R$ 50 — a margem da casa trabalha sem parar.",
          },
          {
            id: "e-1-c",
            type: "MYTH_OR_TRUTH",
            emoji: "📊",
            prompt: "Mito ou verdade?",
            statement: "Quem estuda bastante as estatísticas dos times consegue lucrar sempre nas bets.",
            isTruth: false,
            explanation:
              "MITO. As casas ajustam odds com modelos profissionais e limitam contas que ganham com frequência. A margem embutida faz a maioria esmagadora perder no longo prazo.",
          },
        ],
      },
      {
        id: "e-2",
        code: "E.2",
        title: "Detector de Pirâmide e Guru",
        description: "Os 3 sinais clássicos de golpe.",
        kind: "lesson",
        exercises: [
          {
            id: "e-2-a",
            type: "BOSS_SCENARIO",
            variant: "multi",
            emoji: "🔺",
            context:
              "Um influencer anuncia: \"Ganhe 1,5% AO DIA com nosso robô de trade. Risco zero! Indique 3 amigos e ganhe bônus!\"",
            prompt: "Selecione os 3 sinais clássicos de golpe presentes:",
            options: [
              { id: "a", text: "Retorno garantido de 1% a 2% ao dia" },
              { id: "b", text: "Foco em recrutar amigos (bônus por indicação)" },
              { id: "c", text: "Promessa sem risco em renda variável" },
              { id: "d", text: "Ser divulgado em rede social" },
            ],
            correctIds: ["a", "b", "c"],
            explanation:
              "1,5% ao dia ≈ 7.000% ao ano — impossível de sustentar. Quando o lucro vem de novos entrantes (recrutamento), é pirâmide. E renda variável SEMPRE tem risco.",
          },
          {
            id: "e-2-b",
            type: "MULTIPLE_CHOICE_DILEMMA",
            emoji: "🕵️",
            prompt: "Antes de investir em qualquer oferta, qual verificação é essencial?",
            options: [
              { id: "a", text: "Ver quantos seguidores o influenciador tem" },
              { id: "b", text: "Consultar se a empresa é autorizada pela CVM/Banco Central" },
              { id: "c", text: "Ler os depoimentos de quem já ganhou" },
            ],
            correctId: "b",
            explanation:
              "Seguidores e depoimentos podem ser comprados. A CVM e o Banco Central mantêm cadastros públicos de quem pode captar e oferecer investimentos.",
          },
          {
            id: "e-2-c",
            type: "MYTH_OR_TRUTH",
            emoji: "🎓",
            prompt: "Mito ou verdade?",
            statement: "Se o curso promete \"liberdade financeira em 30 dias\", o vendedor ganha mais vendendo o curso do que aplicando o método.",
            isTruth: true,
            explanation:
              "VERDADE (na grande maioria dos casos). Se o método funcionasse como prometido, não seria preciso vender curso. Desconfie de quem lucra com a sua esperança.",
          },
        ],
      },
      {
        id: "e-3",
        code: "E.3",
        title: "Day Trade, Cripto Meme e Viés de Sobrevivência",
        description: "Por que você só vê quem ganhou.",
        kind: "lesson",
        exercises: [
          {
            id: "e-3-a",
            type: "MULTIPLE_CHOICE_DILEMMA",
            emoji: "📸",
            context: "No seu feed, só aparecem prints de gente que ficou rica com uma cripto meme.",
            prompt: "Que viés cognitivo está distorcendo sua percepção?",
            options: [
              { id: "a", text: "Viés de sobrevivência: os milhares que perderam não postam" },
              { id: "b", text: "Diversificação inteligente" },
              { id: "c", text: "Efeito dos juros compostos" },
            ],
            correctId: "a",
            explanation:
              "Você vê apenas os \"sobreviventes\". Estudos sobre day trade no Brasil mostram que a grande maioria das pessoas físicas que insistem na prática perde dinheiro.",
          },
          {
            id: "e-3-b",
            type: "MYTH_OR_TRUTH",
            emoji: "🚀",
            prompt: "Mito ou verdade?",
            statement: "Uma pequena parte do patrimônio (ex.: até 5%) em ativos especulativos pode ser aceitável — DEPOIS da reserva pronta.",
            isTruth: true,
            explanation:
              "VERDADE. O problema não é o risco em si, é a ordem e a dose. Com reserva e base sólida, uma fatia pequena e consciente não compromete seu futuro.",
          },
        ],
      },
      {
        id: "e-boss",
        code: "🏆",
        title: "Chefão Especial: Ordem Correta do Patrimônio",
        description: "Monte a pirâmide antes de arriscar um centavo.",
        kind: "boss",
        exercises: [
          {
            id: "e-boss-a",
            type: "BOSS_SCENARIO",
            variant: "order",
            pyramid: true,
            emoji: "🏛️",
            context:
              "Jordan quer \"multiplicar por 10x\". Antes, precisa construir a base da pirâmide patrimonial.",
            prompt: "Toque nos itens na ordem correta (da BASE para o TOPO):",
            options: [
              { id: "a", text: "Orçamento sob controle (saber para onde vai o dinheiro)" },
              { id: "b", text: "Quitar dívidas caras (rotativo, cheque especial)" },
              { id: "c", text: "Reserva de emergência (Tesouro Selic / CDB liquidez diária)" },
              { id: "d", text: "Investimentos de longo prazo diversificados (IPCA+, FIIs, ETFs)" },
              { id: "e", text: "Especulação consciente (cripto, no máximo ~5%)" },
            ],
            correctIds: ["a", "b", "c", "d", "e"],
            explanation:
              "Cada degrau protege o próximo. Sem reserva, qualquer imprevisto força vender ativos voláteis no pior momento — ou voltar para as dívidas.",
          },
          {
            id: "e-boss-b",
            type: "BOSS_SCENARIO",
            variant: "single",
            emoji: "🐺",
            context: "Jordan tem R$ 3.000, nenhuma reserva e um amigo garante: \"Essa moeda vai fazer 20x até o Natal!\"",
            prompt: "Qual é a decisão de um verdadeiro Tubarão do Longo Prazo?",
            options: [
              { id: "a", text: "Colocar tudo: quem não arrisca não petisca" },
              { id: "b", text: "Montar a reserva primeiro e só depois, com no máximo 5%, especular" },
              { id: "c", text: "Pegar empréstimo para colocar o dobro" },
            ],
            correctIds: ["b"],
            explanation:
              "Grandes investidores obcecam primeiro em NÃO PERDER. Promessa de 20x com data marcada é sinal de alerta — não de oportunidade.",
          },
        ],
      },
    ],
  },

  // ════════════════════════════════════════════════════════════
  // FASE 3 — Julius
  // ════════════════════════════════════════════════════════════
  {
    id: "fase-3",
    code: "Fase 3",
    title: "Reserva Inteligente, Renda Fixa & Gastar Sem Culpa",
    subtitle: "Faça o dinheiro guardado trabalhar — e aproveite a vida.",
    emoji: "🛡️",
    target: "julius",
    color: "#10B981",
    colorDark: "#047857",
    lessons: [
      {
        id: "3-1",
        code: "3.1",
        title: "Por que a Poupança é um Balde Furado",
        description: "Juro nominal vs. juro real.",
        kind: "lesson",
        exercises: [
          {
            id: "3-1-a",
            type: "IMPACT_CALCULATOR_CHOICE",
            emoji: "🪣",
            context:
              "Sua poupança rendeu 6,17% no ano. Mas a SUA cesta de consumo (mercado, transporte, aluguel) subiu 7%.",
            prompt: "O que aconteceu com o seu poder de compra?",
            givens: [
              { label: "Rendimento nominal", value: "6,17% a.a." },
              { label: "Inflação da sua cesta", value: "7,00% a.a." },
            ],
            options: [
              { id: "a", text: "Ficou ≈ 6% mais rico" },
              { id: "b", text: "Ficou ≈ 0,8% mais pobre" },
              { id: "c", text: "Ficou igual" },
            ],
            correctId: "b",
            breakdown: [
              "Juro real = (1 + 0,0617) ÷ (1 + 0,07) − 1",
              "= 1,0617 ÷ 1,07 − 1 ≈ −0,78%",
              "R$ 10.000 \"viraram\" R$ 10.617, mas compram o que R$ 9.922 compravam antes",
            ],
            explanation:
              "O saldo subiu, mas o poder de compra caiu. Juro nominal é o número do extrato; juro real é o que importa para a sua vida.",
          },
          {
            id: "3-1-b",
            type: "MYTH_OR_TRUTH",
            emoji: "🐷",
            prompt: "Mito ou verdade?",
            statement: "A poupança é o investimento mais seguro E o que mais rende entre as opções de baixo risco.",
            isTruth: false,
            explanation:
              "MITO. Tesouro Selic e CDBs de 100% do CDI têm segurança semelhante (Governo/FGC) e, com a Selic alta, rendem bem mais que a poupança mesmo após o IR.",
          },
          {
            id: "3-1-c",
            type: "MULTIPLE_CHOICE_DILEMMA",
            emoji: "💤",
            context: "Julius deixa R$ 8.000 parados na conta corrente \"para não correr risco\".",
            prompt: "Qual risco ele está correndo, sem perceber?",
            options: [
              { id: "a", text: "Nenhum: conta corrente é 100% segura" },
              { id: "b", text: "Risco inflacionário: o dinheiro perde valor todo mês" },
              { id: "c", text: "Risco de mercado de ações" },
            ],
            correctId: "b",
            explanation:
              "Dinheiro parado tem rendimento zero. Com inflação de 4–5% ao ano, R$ 8.000 perdem ~R$ 350 de poder de compra por ano.",
          },
        ],
      },
      {
        id: "3-2",
        code: "3.2",
        title: "Desmistificando a Sopa de Letrinhas",
        description: "Selic, CDI, CDB e Tesouro sem medo.",
        kind: "lesson",
        exercises: [
          {
            id: "3-2-a",
            type: "MULTIPLE_CHOICE_DILEMMA",
            emoji: "🔤",
            context: "Julius quer guardar a Reserva de Emergência com segurança, liquidez diária e bom rendimento.",
            prompt: "Qual é a melhor opção?",
            options: [
              { id: "a", text: "Tesouro Selic ou CDB com liquidez diária a 100% do CDI" },
              { id: "b", text: "Ações de uma única empresa" },
              { id: "c", text: "CDB com vencimento em 5 anos sem liquidez" },
              { id: "d", text: "Criptomoedas" },
            ],
            correctId: "a",
            explanation:
              "Tesouro Selic é garantido pelo Tesouro Nacional; CDBs são cobertos pelo FGC até R$ 250 mil por CPF/instituição. Os dois podem ser resgatados a qualquer momento.",
          },
          {
            id: "3-2-b",
            type: "BOSS_SCENARIO",
            variant: "single",
            emoji: "🧩",
            prompt: "Associe: o que é o CDI?",
            options: [
              { id: "a", text: "Taxa de juros que os bancos usam para emprestar entre si — referência para CDBs" },
              { id: "b", text: "Um imposto cobrado sobre investimentos" },
              { id: "c", text: "Um tipo de ação na bolsa" },
            ],
            correctIds: ["a"],
            explanation:
              "O CDI anda colado na Selic (a taxa básica do Banco Central). \"100% do CDI\" significa que o investimento acompanha essa taxa.",
          },
          {
            id: "3-2-c",
            type: "MYTH_OR_TRUTH",
            emoji: "🛡️",
            prompt: "Mito ou verdade?",
            statement: "O FGC garante até R$ 250 mil por CPF e por instituição financeira em CDBs.",
            isTruth: true,
            explanation:
              "VERDADE. O Fundo Garantidor de Créditos protege depósitos e CDBs até esse limite (com teto global por CPF). Por isso, CDB de banco sólido + FGC é uma ótima casa para a reserva.",
          },
        ],
      },
      {
        id: "3-3",
        code: "3.3",
        title: "Do Tamanho Certo: Calculando a Reserva",
        description: "Nem colchão infinito, nem zero.",
        kind: "lesson",
        exercises: [
          {
            id: "3-3-a",
            type: "IMPACT_CALCULATOR_CHOICE",
            emoji: "📏",
            context: "Seus custos ESSENCIAIS somam R$ 1.500 por mês. Você é CLT/estagiário com renda estável.",
            prompt: "Qual é uma faixa adequada para a Reserva de Emergência?",
            givens: [
              { label: "Custo essencial mensal", value: "R$ 1.500" },
              { label: "Regra geral", value: "3 a 6 meses" },
            ],
            options: [
              { id: "a", text: "R$ 1.500" },
              { id: "b", text: "R$ 4.500 a R$ 9.000" },
              { id: "c", text: "R$ 50.000" },
            ],
            correctId: "b",
            breakdown: ["3 × R$ 1.500 = R$ 4.500", "6 × R$ 1.500 = R$ 9.000", "Autônomos/freelas: mire em 6 a 12 meses"],
            explanation:
              "Depois de atingir a reserva, guardar mais na renda fixa de curto prazo tem custo de oportunidade: o excedente pode ir para objetivos e investimentos de longo prazo.",
          },
          {
            id: "3-3-b",
            type: "MYTH_OR_TRUTH",
            emoji: "😌",
            prompt: "Mito ou verdade?",
            statement: "Gastar com lazer planejado é sinal de descontrole financeiro.",
            isTruth: false,
            explanation:
              "MITO. Lazer PLANEJADO faz parte de um orçamento saudável. Culpa ao gastar o que já estava reservado para isso é ansiedade, não prudência.",
          },
        ],
      },
      {
        id: "3-boss",
        code: "🏆",
        title: "Chefão: As Caixinhas da Paz e do Lazer",
        description: "Reserva intocável + desejos carimbados.",
        kind: "boss",
        exercises: [
          {
            id: "3-boss-a",
            type: "BOSS_SCENARIO",
            variant: "multi",
            emoji: "📦",
            context:
              "Julius quer viajar SEM CULPA. Ele vai criar duas caixinhas: a \"Reserva Intocável\" e a \"Caixinha de Desejos Carimbada\".",
            prompt: "Selecione as 3 regras corretas para esse sistema:",
            options: [
              { id: "a", text: "Reserva Intocável: só sai para emergências reais (saúde, desemprego, conserto)" },
              { id: "b", text: "Caixinha de Desejos: aporte mensal fixo carimbado para a viagem" },
              { id: "c", text: "Usar a Reserva para a viagem e repor \"quando der\"" },
              { id: "d", text: "Quando a Caixinha de Desejos bater a meta, gastar sem culpa: o dinheiro já tinha destino" },
              { id: "e", text: "Deixar as duas na conta corrente para facilitar" },
            ],
            correctIds: ["a", "b", "d"],
            explanation:
              "Contabilidade mental a seu favor: dinheiro carimbado elimina a culpa. A reserva traz paz; a caixinha de desejos traz vida.",
          },
          {
            id: "3-boss-b",
            type: "IMPACT_CALCULATOR_CHOICE",
            emoji: "✈️",
            context: "A viagem dos sonhos custa R$ 3.600 e será daqui a 12 meses.",
            prompt: "Quanto Julius precisa carimbar por mês (sem contar os rendimentos)?",
            givens: [
              { label: "Meta", value: "R$ 3.600" },
              { label: "Prazo", value: "12 meses" },
            ],
            options: [
              { id: "a", text: "R$ 300 por mês" },
              { id: "b", text: "R$ 360 por mês" },
              { id: "c", text: "R$ 450 por mês" },
            ],
            correctId: "a",
            breakdown: ["R$ 3.600 ÷ 12 = R$ 300", "Com 100% do CDI rendendo, a meta chega um pouco antes!"],
            explanation: "Metas com valor e prazo viram parcelas a seu favor — o \"crediário\" que paga juros para você.",
          },
        ],
      },
    ],
  },

  // ════════════════════════════════════════════════════════════
  // FASE 4 — Hermione Granger
  // ════════════════════════════════════════════════════════════
  {
    id: "fase-4",
    code: "Fase 4",
    title: "Multiplicação, Dividendos & Liberdade Financeira",
    subtitle: "Coloque os juros compostos para trabalhar por você.",
    emoji: "🚀",
    target: "hermione",
    color: "#8B5CF6",
    colorDark: "#6D28D9",
    lessons: [
      {
        id: "4-1",
        code: "4.1",
        title: "Recebendo \"Aluguéis\" Mensais com R$ 10 (FIIs)",
        description: "Fundos Imobiliários para começar pequeno.",
        kind: "lesson",
        exercises: [
          {
            id: "4-1-a",
            type: "MULTIPLE_CHOICE_DILEMMA",
            emoji: "🏢",
            context:
              "Um Fundo Imobiliário (FII) junta dinheiro de milhares de cotistas para comprar shoppings, galpões e lajes corporativas — e distribui os aluguéis.",
            prompt: "Como você participa desse \"aluguel\"?",
            options: [
              { id: "a", text: "Comprando cotas na bolsa (há FIIs com cota perto de R$ 10) e recebendo rendimentos mensais" },
              { id: "b", text: "Comprando um imóvel inteiro financiado" },
              { id: "c", text: "Só é possível com mais de R$ 100 mil" },
            ],
            correctId: "a",
            explanation:
              "FIIs democratizam o mercado imobiliário: com pouco dinheiro você vira \"sócio\" de vários imóveis e recebe proventos geralmente todo mês.",
          },
          {
            id: "4-1-b",
            type: "MYTH_OR_TRUTH",
            emoji: "🧾",
            prompt: "Mito ou verdade?",
            statement: "Pela regra vigente, os rendimentos mensais de FIIs são isentos de IR para pessoa física (cumpridas as condições legais).",
            isTruth: true,
            explanation:
              "VERDADE. Os rendimentos distribuídos são isentos para PF quando o fundo e o investidor cumprem as regras (cotas negociadas em bolsa, mínimo de cotistas, investidor com menos de 10%). Já o LUCRO na venda das cotas paga 20% de IR.",
          },
          {
            id: "4-1-c",
            type: "IMPACT_CALCULATOR_CHOICE",
            emoji: "🧮",
            context: "Um FII com cota de R$ 10 paga R$ 0,09 por cota todo mês.",
            prompt: "Quantas cotas você precisa para receber ~R$ 100 por mês?",
            givens: [
              { label: "Rendimento por cota", value: "R$ 0,09/mês" },
              { label: "Preço da cota", value: "R$ 10" },
              { label: "Meta mensal", value: "R$ 100" },
            ],
            options: [
              { id: "a", text: "≈ 112 cotas (R$ 1.120)" },
              { id: "b", text: "≈ 1.112 cotas (R$ 11.120)" },
              { id: "c", text: "≈ 11.112 cotas (R$ 111.120)" },
            ],
            correctId: "b",
            breakdown: ["R$ 100 ÷ R$ 0,09 ≈ 1.112 cotas", "1.112 × R$ 10 ≈ R$ 11.120 investidos", "Reinvestindo os rendimentos, você chega lá mais rápido"],
            explanation:
              "Rendimentos passados não garantem os futuros, mas a lógica é clara: cada cota comprada é um tijolinho de renda passiva.",
          },
        ],
      },
      {
        id: "4-2",
        code: "4.2",
        title: "Ações, ETFs e Diversificação Inteligente",
        description: "Não coloque todos os ovos na mesma cesta.",
        kind: "lesson",
        exercises: [
          {
            id: "4-2-a",
            type: "MULTIPLE_CHOICE_DILEMMA",
            emoji: "🥚",
            context: "Hermione, 22 anos, já tem reserva completa e quer montar uma carteira de longo prazo.",
            prompt: "Qual carteira é mais equilibrada para começar?",
            options: [
              { id: "a", text: "100% em ações de uma única empresa \"promissora\"" },
              { id: "b", text: "Renda Fixa IPCA+ (40%) + FIIs (25%) + Ações/ETFs Brasil e globais (35%)" },
              { id: "c", text: "100% na poupança" },
            ],
            correctId: "b",
            explanation:
              "Diversificar entre classes (renda fixa real, imóveis, ações nacionais e globais) reduz o risco sem abrir mão do crescimento. Os percentuais variam com o perfil e o objetivo.",
          },
          {
            id: "4-2-b",
            type: "MULTIPLE_CHOICE_DILEMMA",
            emoji: "🧺",
            prompt: "O que é um ETF?",
            options: [
              { id: "a", text: "Um fundo negociado em bolsa que replica um índice (ex.: Ibovespa, S&P 500)" },
              { id: "b", text: "Uma criptomoeda estável" },
              { id: "c", text: "Um título de dívida do governo" },
            ],
            correctId: "a",
            explanation:
              "Com uma única cota de ETF você compra um pedacinho de dezenas ou centenas de empresas — diversificação instantânea e com baixo custo.",
          },
          {
            id: "4-2-c",
            type: "MYTH_OR_TRUTH",
            emoji: "🌎",
            prompt: "Mito ou verdade?",
            statement: "Investir em ETFs globais ajuda a proteger o patrimônio de riscos concentrados no Brasil.",
            isTruth: true,
            explanation:
              "VERDADE. Exposição internacional (e ao dólar) diversifica riscos econômicos e políticos de um único país.",
          },
        ],
      },
      {
        id: "4-3",
        code: "4.3",
        title: "Aportes Constantes & Preço Médio",
        description: "Constância vence timing.",
        kind: "lesson",
        exercises: [
          {
            id: "4-3-a",
            type: "MULTIPLE_CHOICE_DILEMMA",
            emoji: "📆",
            context: "A bolsa caiu 15% neste mês. Hermione tem seu aporte mensal programado.",
            prompt: "O que um investidor de longo prazo costuma fazer?",
            options: [
              { id: "a", text: "Vender tudo para não perder mais" },
              { id: "b", text: "Manter o aporte: comprar mais cotas pelo mesmo valor reduz o preço médio" },
              { id: "c", text: "Parar de investir até \"o mercado melhorar\"" },
            ],
            correctId: "b",
            explanation:
              "Aportes constantes compram mais cotas quando o preço cai. Tentar acertar o \"momento certo\" (timing) costuma dar errado até para profissionais.",
          },
          {
            id: "4-3-b",
            type: "MYTH_OR_TRUTH",
            emoji: "🔥",
            prompt: "Mito ou verdade?",
            statement: "No movimento FIRE, a \"regra dos 4%\" sugere que um patrimônio de 25x seus gastos anuais pode sustentar a independência financeira.",
            isTruth: true,
            explanation:
              "VERDADE (como referência). Gastos de R$ 4.000/mês = R$ 48.000/ano → meta de ~R$ 1,2 milhão. É uma heurística dos EUA; no Brasil, muitos usam taxas mais conservadoras.",
          },
        ],
      },
      {
        id: "4-boss",
        code: "🏆",
        title: "Chefão Final: O Efeito Bola de Neve",
        description: "Reinvestir vs. gastar os dividendos por 10 anos.",
        kind: "boss",
        exercises: [
          {
            id: "4-boss-a",
            type: "IMPACT_CALCULATOR_CHOICE",
            emoji: "⛄",
            context:
              "Hermione investe R$ 10.000 em FIIs que pagam 0,8% ao mês. Ela compara dois caminhos por 10 anos (120 meses).",
            prompt: "Se ela REINVESTIR todos os rendimentos, quanto terá aproximadamente ao fim?",
            givens: [
              { label: "Capital inicial", value: "R$ 10.000" },
              { label: "Rendimento", value: "0,8% a.m." },
              { label: "Prazo", value: "120 meses" },
            ],
            options: [
              { id: "a", text: "≈ R$ 10.000 (igual a quem gasta)" },
              { id: "b", text: "≈ R$ 19.600 (juros simples)" },
              { id: "c", text: "≈ R$ 26.000 (juros compostos)" },
            ],
            correctId: "c",
            breakdown: [
              "Gastando: patrimônio fica em R$ 10.000 e paga ~R$ 80/mês",
              "Reinvestindo: R$ 10.000 × (1,008)¹²⁰ ≈ R$ 26.000",
              "Renda mensal ao fim: ≈ R$ 208/mês — 2,6x maior!",
            ],
            explanation:
              "Isso é a bola de neve: rendimentos geram cotas, que geram mais rendimentos. (Simulação didática, sem considerar valorização das cotas, vacância ou inflação.)",
          },
          {
            id: "4-boss-b",
            type: "BOSS_SCENARIO",
            variant: "order",
            emoji: "🧙‍♀️",
            context: "Monte o ciclo virtuoso da Liberdade Financeira.",
            prompt: "Toque nas etapas na ordem correta do ciclo:",
            options: [
              { id: "a", text: "Aportar todo mês (pague-se primeiro)" },
              { id: "b", text: "Comprar ativos que geram renda" },
              { id: "c", text: "Receber dividendos/juros" },
              { id: "d", text: "Reinvestir os rendimentos" },
              { id: "e", text: "Renda passiva cobre os gastos (FIRE)" },
            ],
            correctIds: ["a", "b", "c", "d", "e"],
            explanation:
              "Aporte → ativos → renda → reinvestimento → mais renda. Repetido por anos, o ciclo transforma salário em patrimônio e patrimônio em liberdade.",
          },
          {
            id: "4-boss-c",
            type: "MYTH_OR_TRUTH",
            emoji: "⏳",
            prompt: "Mito ou verdade?",
            statement: "Começar a investir aos 20 com R$ 300/mês pode gerar mais patrimônio aos 60 do que começar aos 35 com R$ 600/mês.",
            isTruth: true,
            explanation:
              "VERDADE. Com retorno real de ~5% a.a., 40 anos de R$ 300 superam 25 anos de R$ 600. O tempo é o ingrediente mais poderoso dos juros compostos.",
          },
        ],
      },
    ],
  },
];

export const PHASE_ORDER: PhaseId[] = CURRICULUM.map((p) => p.id);

export function getPhase(id: PhaseId): Phase {
  const p = CURRICULUM.find((x) => x.id === id);
  if (!p) throw new Error(`Fase não encontrada: ${id}`);
  return p;
}

export function findLesson(lessonId: string): { phase: Phase; lesson: Lesson } | null {
  for (const phase of CURRICULUM) {
    const lesson = phase.lessons.find((l) => l.id === lessonId);
    if (lesson) return { phase, lesson };
  }
  return null;
}

export const ALL_LESSONS: Lesson[] = CURRICULUM.flatMap((p) => p.lessons);
