# FinPop — o Duolingo das Finanças 🎭💸

Plataforma gamificada de Educação Financeira para jovens com **Motor de Diagnóstico Comportamental baseado em Cultura Pop**.

## Rodando

```bash
npm install
npm run dev        # http://localhost:3000
# ou produção
npm run build && npm start
```

Zero configuração externa: o progresso fica no `localStorage` (Zustand) e é espelhado em um banco JSON local (`.finpop-data/db.json`) via Route Handlers.

## Stack
Next.js 14 (App Router) · TypeScript · Tailwind CSS · Radix Primitives (Dialog, Slider, Tabs) · lucide-react · framer-motion · canvas-confetti · Recharts · Zustand

## Estrutura

```
src/
  app/
    diagnostico/         Onboarding: quiz de 7 perguntas + revelação do perfil
    licao/[lessonId]/    Lesson Player fullscreen (estilo Duolingo)
    (app)/trilha         Mapa serpenteante das 5 fases
    (app)/perfil         Perfil Pop: card Wrapped, radar 5 eixos, evolução
    (app)/simulador      Custo da Impulsividade · Poder do Tempo
    (app)/conquistas     Badges, missões semanais e Liga (ranking)
    api/progress         GET/PUT do progresso (banco JSON)
    api/leaderboard      Ranking semanal (seed + jogadores locais)
  data/                  profiles.ts · quiz.ts · curriculum.ts · gamification.ts
  lib/placement.ts       Placement Engine (nivelamento + regra híbrida)
  lib/finance.ts         Motor de simulação financeira
  store/useFinPopStore.ts
  components/            layout · trail · lesson · quiz · profile · simulator · achievements · ui
```

## Placement Engine (`src/lib/placement.ts`)
1. Cada resposta soma 1 ponto em um dos 5 eixos (`regina`, `peter`, `jordan`, `julius`, `hermione`).
2. Vencedor = maior pontuação. Desempate pelo maior risco de dano financeiro: `jordan > regina > peter > julius > hermione`.
3. Fase recomendada → `CURRENT`; anteriores → `SKIPPED_BY_DIAGNOSTIC` (douradas, revisáveis); posteriores → `UNLOCKED_NEXT`.
4. **Regra híbrida:** vencedor ≠ `jordan` com ≥ 1 resposta `jordan` → alerta na Fase 2.5.

## Modo Apresentação Acadêmica
Botão flutuante **🎓 Modo Apresentação** (todas as telas), os avatares no card "Arquétipo ativo" ou "pular e escolher um perfil" na tela inicial: troca entre os 5 perfis com 1 clique e reconfigura radar, diagnóstico e trilha ao vivo. Os presets de Regina e Peter incluem 1 resposta "jordan" para demonstrar a regra híbrida.

## Gamificação
- Lição: +20 XP / +10 💎 · Chefão: +50 XP / +30 💎 · Sem erros: +10 XP · Revisão: +5 XP
- Erro = −1 ❤️ e o exercício volta ao fim da fila; vidas recarregam diariamente ou por 50 💎
- Evolução do avatar: Nv.1 (0 XP) → Nv.2 (250 XP) → Nv.3 (600 XP)

> Projeto educacional. Taxas (CDI, poupança, rotativo, carteira) são premissas didáticas editáveis e não constituem recomendação de investimento.
