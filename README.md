# FinPop — o Duolingo das Finanças 🎭💸

Plataforma gamificada de Educação Financeira para jovens com **Motor de Diagnóstico Comportamental baseado em Cultura Pop (Multiverso Financeiro)**, **Plano de Aprendizagem Adaptativo** e **Mentor IA Personalizado (FinBot)**.

## Rodando

```bash
npm install
npm run dev        # http://localhost:3000
# ou produção
npm run build && npm start
```

Zero configuração externa: o progresso fica no `localStorage` (Zustand v3) e é espelhado em um banco JSON local (`.finpop-data/db.json`, com fallback automático para `os.tmpdir()` em ambientes serverless e proteção contra bloqueios do OneDrive no Windows) via Route Handlers.

Opcionalmente, crie um `.env.local` com `GEMINI_API_KEY` ou `OPENAI_API_KEY` para conectar o **FinBot** a uma LLM em nuvem (sem a chave, o motor especialista local funciona 100% offline).

## Stack
Next.js 14 (App Router) · TypeScript · Tailwind CSS · Radix Primitives (Dialog, Slider, Tabs) · lucide-react · framer-motion · canvas-confetti · Recharts · Zustand

## Estrutura

```
src/
  app/
    diagnostico/         Onboarding: quiz financeiro (7 perguntas) + motivações (5) + universo cultural + revelação
    licao/[lessonId]/    Lesson Player fullscreen (estilo Duolingo) com dica/explicação por IA
    (app)/trilha         Mapa serpenteante das 5 fases (reordenado pelo plano personalizado)
    (app)/perfil         Perfil Pop: Multiverso Financeiro, compatibilidade, evolução e explorador de personagens
    (app)/mentor         FinBot: Mentor IA Pop personalizado por personagem e arquétipo
    (app)/simulador      Custo da Impulsividade · Poder do Tempo (recomendação automática por perfil)
    (app)/conquistas     Badges, Conquistas do Multiverso (15 arquétipos), missões semanais e Liga (ranking)
    api/ai               Motor Híbrido de IA (Gemini / OpenAI + Fallback Especialista Local)
    api/progress         GET/PUT do progresso (banco JSON resiliente)
    api/leaderboard      Ranking semanal (seed + jogadores locais)
  data/
    archetypes-v2.ts     Catálogo editorial: 15 arquétipos financeiros e 151 personagens pop com vetores 5 eixos
    profiles.ts          Perfis base e presets de demonstração
    quiz.ts              Questionário comportamental base (7 perguntas)
    curriculum.ts        5 fases × (3 lições + 1 chefão) = 20 módulos interativos
    gamification.ts      Missões diárias/semanais, 15 badges gerais, 15 Conquistas do Multiverso e Liga
  lib/
    diagnostic-v2.ts     Motor multidimensional (5 eixos + motivações + matching cultural com proteção etária)
    learning-plan.ts     Plano de aprendizagem dinâmico por arquétipos combinados e trava anti-golpe
    personalization.ts   Estratégias, foco, missões práticas, simulador e evolução para os 15 arquétipos
    character-theme.ts   Paleta hex estável, monograma (`CharacterMark`) e `--pop-accent` por personagem
    placement.ts         Placement Engine legado (compatibilidade e regra híbrida anti-golpe)
    ai-mentor.ts         Motor comportamental e prompts socráticos do FinBot IA
    finance.ts           Motor de simulação financeira
    db.ts                Persistência JSON local com fallback para `/tmp`
  store/useFinPopStore.ts
  components/            layout · trail · lesson · quiz · profile · mentor · simulator · achievements · ui
```

## Diagnóstico Multidimensional & Multiverso (`src/lib/diagnostic-v2.ts` e `src/data/archetypes-v2.ts`)
1. **5 Eixos Financeiros Independentes (0–100):** `impulse` (Impulso), `pixChaos` (Caos no Pix), `riskAppetite` (Apetite a risco), `spendingAversion` (Aversão a gastar) e `strategy` (Estratégia).
2. **15 Arquétipos Financeiros & 151 Personagens Pop:** Combina as 7 perguntas situacionais com 5 perguntas de motivação e preferências culturais opcionais (faixa etária, mídias e universos como séries, filmes, animes, animações, livros, cultura BR, memes e figuras públicas).
3. **Proteção Etária:** Usuários na faixa `13–17` não recebem match com o arquétipo `gambler` (atalhos arriscados).
4. **Identidade Visual Individual (`src/lib/character-theme.ts`):** Cada personagem recebe paleta hex estável, monograma e cor de destaque dinâmica (`--pop-accent`) aplicada em todo o app.

## Plano de Aprendizagem Personalizado (`src/lib/learning-plan.ts` e `src/lib/placement.ts`)
- No **Diagnóstico v2**, todas as 5 fases permanecem no plano e são reordenadas conforme a afinidade dos arquétipos e pontuações dos eixos.
- **Trava Anti-Golpe (Fase 2.5):** Detectando risco (`scores.jordan > 0`, `riskAppetite >= 75` ou arquétipo `gambler`), a **Blindagem Anti-Golpe** assume prioridade máxima (no modo legado, é alertada e desbloqueada imediatamente).
- **Ordem Segura de Investimentos:** A Fase 3 (Reserva Inteligente) é sempre posicionada antes da Fase 4 (Multiplicação & Renda Variável).

## FinBot — Mentor IA Pop (`src/lib/ai-mentor.ts` e `/api/ai`)
- **Chat Mentor IA (`/mentor`):** Adapta saudação, linguagem, foco, missão prática e perguntas sugeridas ao personagem e arquétipo ativos, além de interpretar valores em `R$` para simular regra 50-30-20, rotativo e investimentos em tempo real.
- **Ajuda com IA nas Lições (Estilo Duolingo Max):**
  - **💡 Pedir Dica da IA:** Dica socrática contextual antes de confirmar a resposta, sem entregar o gabarito.
  - **🤖 Explicar com IA:** Explicação personalizada após responder, conectando o conceito financeiro ao perfil do jovem.
- **Arquitetura Híbrida (Offline-Ready):** Funciona imediatamente com zero configuração usando o motor especialista local e, caso `GEMINI_API_KEY` ou `OPENAI_API_KEY` seja definida em `.env.local`, utiliza a LLM em nuvem automaticamente.

## Modo Apresentação Acadêmica
Botão flutuante **🎓 Modo Apresentação** (todas as telas), explorador na tela **Meu Perfil Pop** ou *"pular e escolher um perfil"* na tela inicial: permite buscar e simular qualquer um dos **151 personagens / 15 arquétipos** em 1 clique, reconfigurando paleta visual, diagnóstico, trilha, simulador recomendado e FinBot ao vivo.

## Gamificação
- Lição: +20 XP / +10 💎 · Chefão: +50 XP / +30 💎 · Sem erros: +10 XP · Revisão: +5 XP
- Erro = −1 ❤️ e o exercício volta ao fim da fila; vidas recarregam diariamente ou pelo modal de vidas no topo por 50 💎
- Missões diárias (visíveis também no mobile/tablet), missões semanais resgatáveis (+30 XP / +50 💎) e **15 Conquistas do Multiverso** (2 lições específicas + 3 missões práticas no diagnóstico real)
- Evolução do arquétipo: Nv.1 (0 XP) → Nv.2 (250 XP) → Nv.3 (600 XP)

> Projeto educacional. Resultados do diagnóstico são lúdicos (não constituem avaliação psicológica) e taxas (CDI, poupança, rotativo, carteira) são premissas didáticas editáveis que não constituem recomendação de investimento.
