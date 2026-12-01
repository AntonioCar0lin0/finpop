"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, GraduationCap } from "lucide-react";
import Link from "next/link";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { ProgressBar } from "@/components/ui/progress-bar";
import { getEvolution, PROFILES } from "@/data/profiles";
import { useFinPopStore } from "@/store/useFinPopStore";
import { personalize } from "@/lib/personalization";
import { CharacterMark } from "@/components/quiz/Multiverse";
import { CHARACTERS, ARCHETYPES } from "@/data/archetypes-v2";

export function ArchetypeCard() {
  const profileId = useFinPopStore((s) => s.profile);
  const xp = useFinPopStore((s) => s.xp);
  const source = useFinPopStore((s) => s.source);
  const diagnostic = useFinPopStore(s=>s.diagnostic);
  const primary = CHARACTERS.find(c=>c.id===diagnostic?.matches[0]?.id);
  const archetype = ARCHETYPES.find(a=>a[0]===primary?.archetype);
  const p = PROFILES[profileId];
  const experience = personalize(profileId, diagnostic, xp);
  const evo = experience;

  return (
    <div className="card overflow-hidden">
      <div
        className="relative px-5 pb-4 pt-5"
        style={{ background: `linear-gradient(135deg, ${experience.color}26, transparent 70%)` }}
      >
        <div className="flex items-center justify-between">
          <p className="eyebrow">Arquétipo ativo</p>
          {source === "demo" && (
            <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-[10px] font-extrabold uppercase text-violet-400">
              Simulado
            </span>
          )}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={primary?.id ?? profileId}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.22 }}
            className="mt-3 flex items-center gap-4"
          >
            <div className="animate-float">
              {primary ? <CharacterMark character={primary} size={60}/> : <ProfileAvatar id={profileId} size={60} />}
            </div>
            <div className="min-w-0">
              <p className="truncate text-lg font-extrabold">{primary?.name ?? p.character}</p>
              <p className="truncate text-xs font-bold" style={{ color: experience.color }}>
                {archetype?.[1] ?? p.archetype}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-4">
          <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs">
            <span className="font-extrabold">
              Nível {evo.current.level}: <span className="font-bold text-muted">{evo.current.title}</span>
            </span>
            <span className="shrink-0 font-bold tabular-nums text-muted">{xp} XP</span>
          </div>
          <ProgressBar value={evo.progress} color={experience.color} height={12} label="Progresso de evolução" />
          <p className="mt-1.5 text-[11px] font-semibold text-subtle">
            {evo.next ? (
              <>
                Faltam {evo.next.minXp - xp} XP para <b className="text-muted">Nv.{evo.next.level} · {evo.next.title}</b>
              </>
            ) : (
              "Evolução máxima alcançada! 🎉"
            )}
          </p>
        </div>
      </div>

      <div className="border-t-2 border-line px-5 py-4">
        <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted">
          <GraduationCap className="h-3.5 w-3.5 text-violet-500 dark:text-violet-400" /> Multiverso & IA
        </p>
        <div className="flex flex-col gap-1.5">
          <Link
            href="/perfil"
            className="focus-ring flex items-center justify-between rounded-xl px-2 py-1.5 text-xs font-extrabold uppercase tracking-wide text-violet-600 hover:bg-violet-500/10 dark:text-violet-400"
          >
            <span>Ver meu Perfil Pop</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
          <Link
            href="/perfil#explorar"
            className="focus-ring flex items-center justify-between rounded-xl px-2 py-1.5 text-xs font-extrabold uppercase tracking-wide text-muted hover:bg-surface-2 hover:text-fg"
          >
            <span>Simular 151 personagens</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
          <Link
            href="/mentor"
            className="focus-ring mt-1 flex items-center justify-between rounded-xl bg-pink-500/10 px-2.5 py-2 text-xs font-extrabold uppercase tracking-wide text-pink-600 hover:bg-pink-500/20 dark:text-pink-400"
          >
            <span>🤖 Tirar dúvida com Mentor IA</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
