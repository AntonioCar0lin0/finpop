// ─────────────────────────────────────────────────────────────
// FinPop — Tipos de domínio
// ─────────────────────────────────────────────────────────────

export type ProfileId = "regina" | "peter" | "jordan" | "julius" | "hermione";

export const PROFILE_IDS: ProfileId[] = ["regina", "peter", "jordan", "julius", "hermione"];

export type Scores = Record<ProfileId, number>;

export interface EvolutionLevel {
  level: number;
  title: string;
  minXp: number;
}

export interface Profile {
  id: ProfileId;
  archetype: string; // "O Ostentador Impulsivo"
  character: string; // "Regina George"
  altCharacter: string; // "Becky Bloom"
  source: string; // "Meninas Malvadas"
  emoji: string;
  tagline: string;
  diagnosis: string;
  color: string; // hex
  colorDark: string; // hex para sombra 3D
  gradient: [string, string];
  recommendedPhaseId: PhaseId;
  axisLabel: string; // rótulo do eixo no radar
  evolution: EvolutionLevel[];
  strengths: string[];
  blindSpots: string[];
  practicalMission: string; // missão prática do dia (mundo real)
}

// ── Questionário ─────────────────────────────────────────────
export interface QuizOption {
  profile: ProfileId;
  text: string;
}

export interface QuizQuestion {
  id: string;
  emoji: string;
  question: string;
  options: QuizOption[];
}

// ── Currículo ────────────────────────────────────────────────
export type PhaseId = "fase-1" | "fase-2" | "fase-2-5" | "fase-3" | "fase-4";

export type ExerciseType =
  | "MULTIPLE_CHOICE_DILEMMA"
  | "MYTH_OR_TRUTH"
  | "IMPACT_CALCULATOR_CHOICE"
  | "BOSS_SCENARIO";

interface ExerciseBase {
  id: string;
  type: ExerciseType;
  /** Contexto/cenário exibido antes da pergunta */
  context?: string;
  emoji?: string;
  prompt: string;
  /** Explicação didática mostrada na barra de feedback */
  explanation: string;
}

export interface ChoiceOption {
  id: string;
  text: string;
}

export interface DilemmaExercise extends ExerciseBase {
  type: "MULTIPLE_CHOICE_DILEMMA";
  options: ChoiceOption[];
  correctId: string;
}

export interface MythExercise extends ExerciseBase {
  type: "MYTH_OR_TRUTH";
  statement: string;
  isTruth: boolean;
}

export interface ImpactExercise extends ExerciseBase {
  type: "IMPACT_CALCULATOR_CHOICE";
  givens: { label: string; value: string }[];
  options: ChoiceOption[];
  correctId: string;
  breakdown: string[];
}

export interface BossExercise extends ExerciseBase {
  type: "BOSS_SCENARIO";
  /** multi = selecionar a combinação correta; order = ordenar; single = escolha única */
  variant: "multi" | "order" | "single";
  options: ChoiceOption[];
  /** multi/single: ids corretos. order: ids na ordem correta */
  correctIds: string[];
  /** order: exibir como pirâmide (base → topo) em vez de lista de etapas */
  pyramid?: boolean;
}

export type Exercise = DilemmaExercise | MythExercise | ImpactExercise | BossExercise;

export type ExerciseResponse = string | string[] | boolean | null;

export interface Lesson {
  id: string;
  code: string; // "1.1"
  title: string;
  description: string;
  kind: "lesson" | "boss";
  exercises: Exercise[];
}

export interface Phase {
  id: PhaseId;
  code: string; // "Fase 1"
  title: string;
  subtitle: string;
  emoji: string;
  target: ProfileId;
  color: string;
  colorDark: string;
  special?: boolean;
  lessons: Lesson[];
}

// ── Motor de nivelamento ─────────────────────────────────────
export type PhaseStatus = "COMPLETED" | "SKIPPED_BY_DIAGNOSTIC" | "CURRENT" | "UNLOCKED_NEXT";

export type NodeStatus = "completed" | "skipped" | "active" | "locked";

export interface LessonResult {
  completedAt: string;
  mistakes: number;
  xpEarned: number;
}
