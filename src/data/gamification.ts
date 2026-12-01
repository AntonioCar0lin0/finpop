import type { LucideIcon } from "lucide-react";
import {
  Award,
  Brain,
  Crown,
  Flame,
  Gem,
  HeartPulse,
  PiggyBank,
  Rocket,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Swords,
  Theater,
  Wallet,
  LineChart,
} from "lucide-react";

export type DailyMissionId = "flawless" | "xp50" | "simulator" | "practical";

export interface DailyMission {
  id: DailyMissionId;
  title: string;
  reward: { xp?: number; coins?: number };
  manual?: boolean;
}

export const DAILY_MISSIONS: DailyMission[] = [
  { id: "flawless", title: "Completar 1 lição sem perder vidas", reward: { xp: 30 } },
  { id: "xp50", title: "Ganhar 50 XP hoje", reward: { coins: 15 } },
  { id: "simulator", title: "Usar o Simulador Real 1 vez", reward: { xp: 10 } },
  // A missão prática tem texto dinâmico (vem do perfil ativo)
  { id: "practical", title: "", reward: { xp: 20, coins: 10 }, manual: true },
];

export interface WeeklyMission {
  id: string;
  title: string;
  target: number;
  metric: "lessons" | "bosses" | "xp" | "streak";
  reward: string;
}

export const WEEKLY_MISSIONS: WeeklyMission[] = [
  { id: "w-lessons", title: "Concluir 5 lições", target: 5, metric: "lessons", reward: "+50 FinCoins" },
  { id: "w-boss", title: "Derrotar 1 chefão", target: 1, metric: "bosses", reward: "Baú Épico" },
  { id: "w-xp", title: "Acumular 200 XP na semana", target: 200, metric: "xp", reward: "+1 Proteção de Ofensiva" },
  { id: "w-streak", title: "Manter a ofensiva por 7 dias", target: 7, metric: "streak", reward: "Badge Chama Viva" },
];

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "diagnostico", title: "Autoconhecimento", description: "Concluiu o Diagnóstico Pop", icon: Theater, color: "#8B5CF6" },
  { id: "primeira-licao", title: "Primeiro Passo", description: "Concluiu a primeira lição", icon: Sparkles, color: "#10B981" },
  { id: "sem-erros", title: "Mão de Ferro", description: "Lição perfeita, sem perder vidas", icon: HeartPulse, color: "#F43F5E" },
  { id: "chefao", title: "Caçador de Chefões", description: "Derrotou o primeiro chefão", icon: Swords, color: "#F59E0B" },
  { id: "ofensiva-7", title: "Chama Viva", description: "Ofensiva de 7 dias seguidos", icon: Flame, color: "#F59E0B" },
  { id: "simulador", title: "Cientista dos Juros", description: "Usou o Simulador Real", icon: LineChart, color: "#0EA5E9" },
  { id: "fase-1", title: "Detox Completo", description: "Concluiu a Fase 1", icon: ShoppingBag, color: "#EC4899" },
  { id: "fase-2", title: "Mestre do Orçamento", description: "Concluiu a Fase 2", icon: Wallet, color: "#3B82F6" },
  { id: "fase-2-5", title: "Blindado Anti-Golpe", description: "Concluiu a Trilha Especial 2.5", icon: ShieldAlert, color: "#F59E0B" },
  { id: "fase-3", title: "Domador da Selic", description: "Concluiu a Fase 3", icon: PiggyBank, color: "#10B981" },
  { id: "fase-4", title: "Rumo ao FIRE", description: "Concluiu a Fase 4", icon: Rocket, color: "#8B5CF6" },
  { id: "camaleao", title: "Camaleão Pop", description: "Visualizou os 5 perfis no Modo Apresentação", icon: Crown, color: "#EC4899" },
  { id: "maratona", title: "Maratonista", description: "Concluiu 10 lições", icon: Brain, color: "#10B981" },
  { id: "rico", title: "Cofre Cheio", description: "Juntou 500 FinCoins", icon: Gem, color: "#0EA5E9" },
  { id: "lenda", title: "Lenda FinPop", description: "Concluiu toda a trilha", icon: Award, color: "#F59E0B" },
];

/** Ranking semanal pré-populado (Liga Esmeralda) */
export const LEAGUE_SEED = [
  { name: "Lívia M.", xp: 486, emoji: "🦄" },
  { name: "Caio R.", xp: 431, emoji: "🦊" },
  { name: "Duda S.", xp: 377, emoji: "🐼" },
  { name: "Gabriel T.", xp: 312, emoji: "🐯" },
  { name: "Ana Clara", xp: 268, emoji: "🐙" },
  { name: "Pedro H.", xp: 205, emoji: "🦉" },
  { name: "Bia K.", xp: 158, emoji: "🐸" },
  { name: "Rafa L.", xp: 112, emoji: "🐧" },
  { name: "Mateus V.", xp: 74, emoji: "🐢" },
  { name: "Júlia P.", xp: 41, emoji: "🐝" },
];

import type { ArchetypeId } from "./archetypes-v2";
export interface ArchetypeAchievement extends AchievementDef { archetype:ArchetypeId; lessons:string[]; missions:number }
export const ARCHETYPE_ACHIEVEMENTS:ArchetypeAchievement[] = ([
 ["luxurious","Luxo Consciente","1-1","1-3",3],
 ["emotional","Pausa de Ouro","1-1","1-boss",3],
 ["hedonist","Rolê Planejado","2-2","2-boss",3],
 ["chaotic","Detetive do Pix","2-1","2-3",3],
 ["survivor","Base Segura","2-2","3-3",3],
 ["frugal","Lazer Sem Culpa","3-3","3-boss",3],
 ["accumulator","Patrimônio com Propósito","3-2","3-3",3],
 ["gambler","Escudo Contra Atalhos","e-1","e-2",3],
 ["entrepreneur","Caixa de Empreendedor","2-1","2-2",3],
 ["strategist","Plano em Ação","4-2","4-3",3],
 ["balanced","Balança de Ouro","2-2","3-boss",3],
 ["provider","Proteção de Quem Importa","2-2","3-3",3],
 ["dreamer","Sonho com Prazo","2-3","3-3",3],
 ["detached","Autonomia Consciente","2-1","3-3",3],
 ["ambitious","Crescimento Sustentável","e-2","4-2",3],
] as const).map(([archetype,title,a,b,missions])=>({id:"pop-"+archetype,archetype,title,description:"Conclua as duas lições indicadas e resgate três missões práticas deste arquétipo.",icon:Award,color:"#8B5CF6",lessons:[a,b],missions}));
