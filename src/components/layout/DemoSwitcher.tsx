"use client";

import { AnimatePresence, motion } from "framer-motion";
import { GraduationCap, X } from "lucide-react";
import { useState } from "react";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { useToast } from "@/components/ui/toaster";
import { PROFILE_LIST, PROFILES } from "@/data/profiles";
import { getPhase } from "@/data/curriculum";
import { burst } from "@/lib/confetti";
import type { ProfileId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useFinPopStore } from "@/store/useFinPopStore";

/** Hook compartilhado: troca de perfil em 1 clique (Modo Apresentação Acadêmica) */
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

export function ProfileChips({ size = 40, className }: { size?: number; className?: string }) {
  const active = useFinPopStore((s) => s.profile);
  const switchTo = useDemoSwitch();
  return (
    <div className={cn("flex items-center justify-between gap-1.5", className)} role="radiogroup" aria-label="Simular perfil">
      {PROFILE_LIST.map((p) => {
        const on = p.id === active;
        return (
          <motion.button
            key={p.id}
            role="radio"
            aria-checked={on}
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => switchTo(p.id)}
            className={cn("focus-ring rounded-full", !on && "opacity-60 grayscale-[40%] hover:opacity-100 hover:grayscale-0")}
            title={`${p.character} — ${p.archetype}`}
          >
            <ProfileAvatar id={p.id} size={size} ring={on} />
            <span className="sr-only">{p.character}</span>
          </motion.button>
        );
      })}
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
            className="card w-[300px] p-4 shadow-2xl"
          >
            <div className="mb-1 flex items-center justify-between">
              <p className="eyebrow text-violet-400">Modo Apresentação</p>
              <button onClick={() => setOpen(false)} className="focus-ring rounded-md p-1 text-muted hover:text-fg" aria-label="Fechar">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-3 text-xs text-muted">
              Troque de perfil com 1 clique e veja o radar, o diagnóstico e a trilha se reconfigurarem ao vivo.
            </p>
            <ProfileChips size={42} />
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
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
