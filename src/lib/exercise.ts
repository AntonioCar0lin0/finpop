import type { Exercise, ExerciseResponse } from "./types";

export function isAnswerReady(ex: Exercise, r: ExerciseResponse): boolean {
  if (r === null || r === undefined) return false;
  if (ex.type === "BOSS_SCENARIO") {
    if (ex.variant === "order") return Array.isArray(r) && r.length === ex.options.length;
    if (ex.variant === "multi") return Array.isArray(r) && r.length > 0;
  }
  return true;
}

export function checkAnswer(ex: Exercise, r: ExerciseResponse): boolean {
  switch (ex.type) {
    case "MYTH_OR_TRUTH":
      return r === ex.isTruth;
    case "MULTIPLE_CHOICE_DILEMMA":
    case "IMPACT_CALCULATOR_CHOICE":
      return r === ex.correctId;
    case "BOSS_SCENARIO": {
      if (ex.variant === "single") return r === ex.correctIds[0];
      if (!Array.isArray(r)) return false;
      if (ex.variant === "order") return r.length === ex.correctIds.length && r.every((id, i) => id === ex.correctIds[i]);
      const a = [...r].sort().join("|");
      const b = [...ex.correctIds].sort().join("|");
      return a === b;
    }
  }
}

export function correctAnswerText(ex: Exercise): string {
  switch (ex.type) {
    case "MYTH_OR_TRUTH":
      return ex.isTruth ? "É VERDADE" : "É MITO";
    case "MULTIPLE_CHOICE_DILEMMA":
    case "IMPACT_CALCULATOR_CHOICE":
      return ex.options.find((o) => o.id === ex.correctId)?.text ?? "";
    case "BOSS_SCENARIO": {
      const texts = ex.correctIds.map((id) => ex.options.find((o) => o.id === id)?.text ?? "");
      if (ex.variant === "order") return texts.map((t, i) => `${i + 1}. ${t}`).join("  ·  ");
      return texts.join("  +  ");
    }
  }
}

export const EXERCISE_LABEL: Record<Exercise["type"], { label: string; color: string }> = {
  MULTIPLE_CHOICE_DILEMMA: { label: "Dilema Real", color: "#8B5CF6" },
  MYTH_OR_TRUTH: { label: "Mito ou Verdade", color: "#0EA5E9" },
  IMPACT_CALCULATOR_CHOICE: { label: "Calculadora de Impacto", color: "#10B981" },
  BOSS_SCENARIO: { label: "Cenário do Chefão", color: "#F59E0B" },
};
