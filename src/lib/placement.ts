import { CURRICULUM, PHASE_ORDER } from "@/data/curriculum";
import { PROFILES } from "@/data/profiles";
import type { LessonResult, NodeStatus, PhaseId, PhaseStatus, ProfileId, Scores } from "./types";
import { PROFILE_IDS } from "./types";

// ─────────────────────────────────────────────────────────────
// Placement Engine — Motor de Diagnóstico e Nivelamento
// ─────────────────────────────────────────────────────────────

export const emptyScores = (): Scores => ({ regina: 0, peter: 0, jordan: 0, julius: 0, hermione: 0 });

/** Soma 1 ponto no eixo de cada resposta marcada */
export function computeScores(answers: ProfileId[]): Scores {
  const s = emptyScores();
  for (const a of answers) s[a] += 1;
  return s;
}

/**
 * Critério de desempate (protege primeiro contra o maior dano financeiro potencial):
 * jordan > regina > peter > julius > hermione
 */
const TIE_BREAK: ProfileId[] = ["jordan", "regina", "peter", "julius", "hermione"];

export function pickWinner(scores: Scores): ProfileId {
  return [...TIE_BREAK].sort((a, b) => scores[b] - scores[a])[0];
}

/** Regra Híbrida: perfil vencedor ≠ jordan, mas com ≥ 1 resposta jordan */
export function hasRiskTendency(winner: ProfileId, scores: Scores): boolean {
  return winner !== "jordan" && scores.jordan >= 1;
}

/** Percentual de cada eixo (0–100) para radar e card Wrapped */
export function scoresToPercent(scores: Scores): Record<ProfileId, number> {
  const total = PROFILE_IDS.reduce((acc, id) => acc + scores[id], 0) || 1;
  return PROFILE_IDS.reduce(
    (acc, id) => ({ ...acc, [id]: Math.round((scores[id] / total) * 100) }),
    {} as Record<ProfileId, number>,
  );
}

export function recommendedPhaseIndex(profile: ProfileId): number {
  return PHASE_ORDER.indexOf(PROFILES[profile].recommendedPhaseId);
}

export function isPhaseComplete(phaseId: PhaseId, completed: Record<string, LessonResult>): boolean {
  const phase = CURRICULUM.find((p) => p.id === phaseId)!;
  return phase.lessons.every((l) => !!completed[l.id]);
}

/** Status de cada fase segundo o nivelamento (incluindo Regra Híbrida Anti-Golpe na Fase 2.5) */
export function getPhaseStatus(
  phaseIndex: number,
  profile: ProfileId,
  completed: Record<string, LessonResult>,
  scores?: Scores,
): PhaseStatus {
  const phaseId = PHASE_ORDER[phaseIndex];
  const rec = recommendedPhaseIndex(profile);
  if (isPhaseComplete(phaseId, completed)) return "COMPLETED";
  // Regra Híbrida: se o usuário tem tendência a risco (scores.jordan >= 1), a Fase 2.5 nunca é pulada por diagnóstico
  if (phaseId === "fase-2-5" && scores && hasRiskTendency(profile, scores)) {
    return phaseIndex === rec ? "CURRENT" : "UNLOCKED_NEXT";
  }
  if (phaseIndex < rec) return "SKIPPED_BY_DIAGNOSTIC";
  if (phaseIndex === rec) return "CURRENT";
  return "UNLOCKED_NEXT";
}

/**
 * Primeiro nó não concluído a partir da fase recomendada — é o nó "ativo" (pulsante).
 * Se tudo estiver concluído adiante, retorna null.
 */
export function getActiveLessonId(profile: ProfileId, completed: Record<string, LessonResult>): string | null {
  const rec = recommendedPhaseIndex(profile);
  for (let i = rec; i < CURRICULUM.length; i++) {
    for (const l of CURRICULUM[i].lessons) if (!completed[l.id]) return l.id;
  }
  return null;
}

/** Primeiro nó não concluído da Trilha Especial 2.5 quando a Regra Híbrida está ativa */
export function getRiskActiveLessonId(
  profile: ProfileId,
  completed: Record<string, LessonResult>,
  scores?: Scores,
): string | null {
  if (!scores || !hasRiskTendency(profile, scores)) return null;
  const riskPhase = CURRICULUM.find((p) => p.id === "fase-2-5");
  if (!riskPhase) return null;
  for (const l of riskPhase.lessons) {
    if (!completed[l.id]) return l.id;
  }
  return null;
}

export function getNodeStatus(
  lessonId: string,
  phaseIndex: number,
  profile: ProfileId,
  completed: Record<string, LessonResult>,
  activeId: string | null,
  scores?: Scores,
): NodeStatus {
  if (completed[lessonId]) return "completed";
  const phaseId = PHASE_ORDER[phaseIndex];
  const riskActiveId = getRiskActiveLessonId(profile, completed, scores);
  if (phaseId === "fase-2-5" && riskActiveId) {
    return lessonId === riskActiveId ? "active" : "locked";
  }
  if (phaseIndex < recommendedPhaseIndex(profile)) return "skipped";
  if (lessonId === activeId) return "active";
  return "locked";
}

export function canOpenLesson(
  lessonId: string,
  profile: ProfileId,
  completed: Record<string, LessonResult>,
  scores?: Scores,
): boolean {
  const phaseIndex = CURRICULUM.findIndex((p) => p.lessons.some((l) => l.id === lessonId));
  if (phaseIndex < 0) return false;
  const status = getNodeStatus(
    lessonId,
    phaseIndex,
    profile,
    completed,
    getActiveLessonId(profile, completed),
    scores,
  );
  return status !== "locked";
}
