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
    (app)/mentor         FinBot: Mentor IA Pop personalizado por arquétipo
    (app)/simulador      Custo da Impulsividade · Poder do Tempo
    (app)/conquistas     Badges, missões semanais e Liga (ranking)
    api/ai               Motor Híbrido de IA (Gemini / OpenAI + Fallback Especialista Local)
    api/progress         GET/PUT do progresso (banco JSON)
    api/leaderboard      Ranking semanal (seed + jogadores locais)
  data/                  profiles.ts · quiz.ts · curriculum.ts · gamification.ts
  lib/placement.ts       Placement Engine (nivelamento + regra híbrida)
  lib/ai-mentor.ts       Motor comportamental e prompts socráticos do FinBot IA
  lib/finance.ts         Motor de simulação financeira
  store/useFinPopStore.ts
  components/            layout · trail · lesson · quiz · profile · mentor · simulator · achievements · ui
```

## Placement Engine (`src/lib/placement.ts`)
1. Cada resposta soma 1 ponto em um dos 5 eixos (`regina`, `peter`, `jordan`, `julius`, `hermione`).
2. Vencedor = maior pontuação. Desempate pelo maior risco de dano financeiro: `jordan > regina > peter > julius > hermione`.
3. Fase recomendada → `CURRENT`; anteriores → `SKIPPED_BY_DIAGNOSTIC` (douradas, revisáveis); posteriores → `UNLOCKED_NEXT`.
4. **Regra híbrida:** vencedor ≠ `jordan` com ≥ 1 resposta `jordan` → alerta e desbloqueio imediato da Fase 2.5 (Blindagem Anti-Golpe).

## FinBot — Mentor IA Pop (`src/lib/ai-mentor.ts` e `/api/ai`)
- **Chat Mentor IA (`/mentor`):** Adapta a linguagem, metáforas e sugestões de perguntas ao Perfil Pop ativo (*Regina George, Peter Parker, Jordan Belfort, Julius, Hermione*) e interpreta valores em `R$` para simular regra 50-30-20, rotativo e investimentos em tempo real.
- **Ajuda com IA nas Lições (Estilo Duolingo Max):**
  - **💡 Pedir Dica da IA:** Dica socrática contextual antes de confirmar a resposta, sem entregar o gabarito.
  - **🤖 Explicar com IA:** Explicação personalizada após responder, conectando o conceito financeiro ao arquétipo do jovem.
- **Arquitetura Híbrida (Offline-Ready):** Funciona imediatamente com zero configuração usando o motor especialista local e, caso `GEMINI_API_KEY` ou `OPENAI_API_KEY` seja definida em `.env.local`, utiliza a LLM em nuvem automaticamente.

## Modo Apresentação Acadêmica
Botão flutuante **🎓 Modo Apresentação** (todas as telas), os avatares no card "Arquétipo ativo" ou "pular e escolher um perfil" na tela inicial: troca entre os 5 perfis com 1 clique e reconfigura radar, diagnóstico e trilha ao vivo. Os presets de Regina e Peter incluem 1 resposta "jordan" para demonstrar a regra híbrida.

## Gamificação
- Lição: +20 XP / +10 💎 · Chefão: +50 XP / +30 💎 · Sem erros: +10 XP · Revisão: +5 XP
- Erro = −1 ❤️ e o exercício volta ao fim da fila; vidas recarregam diariamente ou por 50 💎
- Evolução do avatar: Nv.1 (0 XP) → Nv.2 (250 XP) → Nv.3 (600 XP)

> Projeto educacional. Taxas (CDI, poupança, rotativo, carteira) são premissas didáticas editáveis e não constituem recomendação de investimento.
