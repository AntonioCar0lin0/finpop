"use client";

import { AnimatePresence, motion } from "framer-motion";
import { GraduationCap, X } from "lucide-react";
import { useState } from "react";
import { CharacterPicker } from "@/components/quiz/Multiverse";
import { useToast } from "@/components/ui/toaster";
import { CHARACTERS } from "@/data/archetypes-v2";
import { getPhase } from "@/data/curriculum";
import { PROFILES } from "@/data/profiles";
import { characterTheme } from "@/lib/character-theme";
import { burst } from "@/lib/confetti";
import { demoDiagnostic } from "@/lib/diagnostic-v2";
import { learningPlan } from "@/lib/learning-plan";
import { computeScores } from "@/lib/placement";
import type { ProfileId } from "@/lib/types";
import { useFinPopStore } from "@/store/useFinPopStore";

/** Hook legado: troca rápida entre os 5 perfis base */
export function useDemoSwitch() {
  const setDemoProfile = useFinPopStore((s) => s.setDemoProfile);
  const push = useToast((s) => s.push);
  return (id: ProfileId) => {
    const p = PROFILES[id];
    setDemoProfile(id);
    burst([p.gradient[0], p.gradient[1], "#ffffff"]);
    push({
      emoji: p.emoji,
      title: `Perfil simulado: ${p.character}`,
      description: `Trilha nivelada → ${getPhase(p.recommendedPhaseId).code}`,
      color: p.color,
    });
  };
}

/** Hook do Multiverso: simula qualquer um dos 151 personagens com feedback visual (toast + confete) */
export function useDemoCharacterSwitch() {
  const setDemoCharacter = useFinPopStore((s) => s.setDemoCharacter);
  const completed = useFinPopStore((s) => s.completed);
  const push = useToast((s) => s.push);

  return (id: string) => {
    const character = CHARACTERS.find((c) => c.id === id);
    const demo = demoDiagnostic(id);
    if (!character || !demo) return;

    setDemoCharacter(id);
    const theme = characterTheme(character);
    const cleanScores = computeScores(Array(7).fill(demo.educationalProfile) as ProfileId[]);
    const plan = learningPlan(demo.diagnostic, completed, cleanScores);
    const nextPhase = plan.phases.find((p) => p.lessons.some((l) => l.id === plan.active)) ?? plan.phases[0];

    burst([theme.color, theme.secondary, "#ffffff"]);
    push({
      emoji: "🎭",
      title: `Perfil simulado: ${character.name}`,
      description: `Trilha priorizada → ${nextPhase.code}: ${nextPhase.title}`,
      color: theme.color,
    });
  };
}

export function ProfileChips({
  className,
  compact = false,
  onAfterSelect,
}: {
  size?: number;
  className?: string;
  compact?: boolean;
  onAfterSelect?: () => void;
}) {
  const switchCharacter = useDemoCharacterSwitch();
  const activeId = useFinPopStore((s) => s.diagnostic?.matches[0]?.id);

  return (
    <div className={className}>
      <CharacterPicker
        compact={compact}
        activeId={activeId}
        onSelect={(id) => {
          switchCharacter(id);
          onAfterSelect?.();
        }}
      />
    </div>
  );
}

/** Barra flutuante discreta, disponível em todas as telas */
export function FloatingDemoSwitcher() {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="fixed right-4 z-50 flex flex-col items-end gap-2 md:right-6"
      style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 84px)" }}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="card flex max-h-[min(72dvh,500px)] w-[min(360px,calc(100vw-32px))] flex-col overflow-hidden p-4 shadow-2xl"
          >
            <div className="mb-1 flex shrink-0 items-center justify-between">
              <p className="eyebrow text-violet-500 dark:text-violet-400">Modo Apresentação</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="focus-ring rounded-md p-1 text-muted hover:bg-surface-2 hover:text-fg"
                aria-label="Fechar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-3 shrink-0 text-xs text-muted">
              Escolha qualquer personagem para reconfigurar paleta, diagnóstico, trilha e FinBot ao vivo.
            </p>
            <div className="min-h-0 flex-1 overflow-y-auto pr-1">
              <ProfileChips compact onAfterSelect={() => setOpen(false)} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((o) => !o)}
        className="focus-ring flex items-center gap-2 rounded-full border-2 border-b-4 border-violet-700 bg-violet-500 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wide text-white shadow-lg shadow-violet-500/20"
        aria-expanded={open}
      >
        <GraduationCap className="h-4 w-4" />
        <span className="hidden sm:inline">Modo Apresentação</span>
        <span className="sm:hidden">Demo</span>
      </motion.button>
    </div>
  );
}
