"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, BadgeCheck, CheckCircle2, Lock, PlayCircle, Sparkles, Unlock } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useFinPopStore } from "@/store/useFinPopStore";
import { personalize } from "@/lib/personalization";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { CharacterMark } from "@/components/quiz/Multiverse";
import { Button } from "@/components/ui/button";
import { PROFILES } from "@/data/profiles";
import type { LessonResult, NodeStatus, Phase, PhaseStatus, ProfileId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { GOLD, GOLD_DARK, nodePalette, TrailNode, type TrailNodeHandle } from "./TrailNode";

// Geometria da trilha serpenteante
const COL_W = 320;
const STEP_Y = 112;
const TOP_PAD = 78;
const OFFSETS = [0, 54, 80, 54, 0, -54, -80, -54];

export function nodePosition(globalIndex: number, localIndex: number) {
  return { x: COL_W / 2 + OFFSETS[globalIndex % OFFSETS.length], y: TOP_PAD + localIndex * STEP_Y };
}

interface Props {
  phase: Phase;
  phaseIndex: number;
  globalStart: number;
  status: PhaseStatus;
  nodeStatuses: NodeStatus[];
  completed: Record<string, LessonResult>;
  isRecommended: boolean;
  showRiskAlert: boolean;
  userProfile: ProfileId;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export function PhaseSection({
  phase,
  globalStart,
  status,
  nodeStatuses,
  completed,
  isRecommended,
  showRiskAlert,
  userProfile,
  selectedId,
  onSelect,
}: Props) {
  const nodeRefs = useRef<Record<string, TrailNodeHandle | null>>({});
  const diagnostic = useFinPopStore(s=>s.diagnostic);
  const experience = personalize(userProfile,diagnostic);
  const points = phase.lessons.map((_, i) => nodePosition(globalStart + i, i));
  const height = TOP_PAD + (phase.lessons.length - 1) * STEP_Y + 70;
  const doneCount = phase.lessons.filter((l) => completed[l.id]).length;

  // Personagem decorativo ao lado da trilha (lado oposto à curva)
  const sideRight = OFFSETS[(globalStart + 2) % OFFSETS.length] < 0;
  const target = PROFILES[phase.target];

  const skipped = status === "SKIPPED_BY_DIAGNOSTIC";
  const banner =
    skipped
      ? { bg: `linear-gradient(135deg, ${GOLD}, #E0A106)`, border: GOLD_DARK }
      : status === "UNLOCKED_NEXT"
        ? { bg: "rgb(var(--surface))", border: "rgb(var(--line))" }
        : { bg: `linear-gradient(135deg, ${phase.color}, ${phase.colorDark})`, border: phase.colorDark };
  const bannerText = status === "UNLOCKED_NEXT" ? "text-fg" : "text-white";

  return (
    <section id={phase.id} aria-labelledby={`${phase.id}-title`} className="scroll-mt-24">
      {/* ── Banner da Fase ── */}
      <div className="relative">
        {status === "CURRENT" && (
          <span
            className="pointer-events-none absolute inset-0 animate-pulse-ring rounded-2xl border-4 [animation-duration:2.2s]"
            style={{ borderColor: phase.color }}
          />
        )}
        <div
          className={cn("relative overflow-hidden rounded-2xl border-b-[6px] px-5 py-4", status === "UNLOCKED_NEXT" && "border-2 border-b-[6px]")}
          style={{ background: banner.bg, borderColor: banner.border }}
        >
          <span className="pointer-events-none absolute -right-4 -top-6 select-none text-[96px] opacity-15" aria-hidden>
            {phase.emoji}
          </span>
          <div className="relative flex flex-wrap items-center gap-2">
            <span className={cn("text-xs font-extrabold uppercase tracking-[0.14em] opacity-90", bannerText)}>
              {phase.code}
              {phase.special && " · Trilha Especial"}
            </span>
            <StatusChip status={status} />
          </div>
          <h2 id={`${phase.id}-title`} className={cn("relative mt-1 text-lg font-extrabold leading-tight sm:text-xl", bannerText)}>
            {phase.emoji} {phase.title}
          </h2>
          <p className={cn("relative mt-1 text-sm font-medium", status === "UNLOCKED_NEXT" ? "text-muted" : "text-white/85")}>
            {phase.subtitle}
          </p>
          <div className="relative mt-3 flex items-center gap-3">
            <div className={cn("h-2 flex-1 overflow-hidden rounded-full", status === "UNLOCKED_NEXT" ? "bg-surface-2" : "bg-black/20")}>
              <motion.div
                className={cn("h-full rounded-full", status === "UNLOCKED_NEXT" ? "" : "bg-white")}
                style={status === "UNLOCKED_NEXT" ? { background: phase.color } : undefined}
                initial={false}
                animate={{ width: `${(doneCount / phase.lessons.length) * 100}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 16 }}
              />
            </div>
            <span className={cn("text-xs font-extrabold tabular-nums", bannerText)}>
              {doneCount}/{phase.lessons.length}
            </span>
          </div>
        </div>
      </div>

      {isRecommended && status !== "COMPLETED" && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-center text-[11px] font-extrabold uppercase tracking-wider"
          style={{ background: `${phase.color}1f`, color: phase.color }}
        >
          <Sparkles className="h-4 w-4 shrink-0" /> Começar aqui — Recomendado para você
        </motion.div>
      )}

      {skipped && (
        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs font-bold" style={{ color: GOLD }}>
          <BadgeCheck className="h-4 w-4 shrink-0" /> Nivelado pelo Diagnóstico — clique nas lições para revisar se quiser
        </p>
      )}

      {showRiskAlert && (
        <div className="mt-3 flex gap-3 rounded-xl border-2 border-amber-500/50 bg-amber-500/10 p-3 text-sm">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <p className="font-semibold">
            <b className="text-amber-500">Atenção:</b> Detectamos tendência a risco/apostas no seu diagnóstico.
            Recomendamos passar pela Blindagem Anti-Golpe!
          </p>
        </div>
      )}

      {/* ── Trilha serpenteante ── */}
      <div className="relative mx-auto" style={{ width: COL_W, maxWidth: "100%", height }}>
        <svg
          className="pointer-events-none absolute inset-0 overflow-visible"
          width={COL_W}
          height={height}
          viewBox={`0 0 ${COL_W} ${height}`}
          aria-hidden
        >
          {points.slice(1).map((p, i) => {
            const a = points[i];
            const midY = (a.y + p.y) / 2;
            const d = `M ${a.x} ${a.y} C ${a.x} ${midY}, ${p.x} ${midY}, ${p.x} ${p.y}`;
            const st = nodeStatuses[i + 1];
            const reached = st !== "locked";
            const color = reached ? nodePalette(nodeStatuses[i], phase).bg : "rgb(var(--line-strong))";
            return (
              <g key={i}>
                <path d={d} stroke="rgb(var(--line))" strokeWidth={14} fill="none" strokeLinecap="round" />
                <motion.path
                  d={d}
                  stroke={color}
                  strokeWidth={reached ? 8 : 5}
                  strokeDasharray={reached ? undefined : "2 14"}
                  fill="none"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6, delay: i * 0.08 }}
                />
              </g>
            );
          })}
        </svg>

        {/* Personagem / ícone decorativo ao lado da fase */}
        <div
          className="pointer-events-none absolute hidden flex-col items-center gap-1.5 sm:flex"
          style={{ top: TOP_PAD + STEP_Y * 0.9, [sideRight ? "left" : "right"]: -150 } as React.CSSProperties}
          aria-hidden
        >
          <div className="animate-float">
            {diagnostic ? (
              isRecommended && experience.character ? (
                <CharacterMark character={experience.character} size={76} />
              ) : (
                <span
                  className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-line bg-surface text-3xl shadow-md"
                  style={{ borderColor: `${phase.color}55` }}
                >
                  {phase.emoji}
                </span>
              )
            ) : (
              <ProfileAvatar id={isRecommended ? userProfile : phase.target} size={80} ring={isRecommended} />
            )}
          </div>
          <span className="max-w-[120px] text-center text-[11px] font-extrabold uppercase tracking-wide text-muted">
            {isRecommended ? "Você está aqui" : diagnostic ? phase.code : `Alvo: ${target.character}`}
          </span>
        </div>

        {phase.lessons.map((lesson, i) => {
          const pt = points[i];
          const st = nodeStatuses[i];
          const boss = lesson.kind === "boss";
          const size = boss ? 84 : 72;
          return (
            <div
              key={lesson.id}
              className="absolute"
              style={{ left: pt.x - size / 2, top: pt.y - size / 2, zIndex: selectedId === lesson.id ? 20 : 1 }}
            >
              {st === "active" && selectedId !== lesson.id && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: [0, -5, 0] }}
                  transition={{ y: { repeat: Infinity, duration: 1.6, ease: "easeInOut" } }}
                  className="pointer-events-none absolute -top-12 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl border-2 border-b-4 border-line bg-surface px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide"
                  style={{ color: phase.color }}
                >
                  Começar
                  <span className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-line bg-surface" />
                </motion.div>
              )}
              <TrailNode
                ref={(h) => {
                  nodeRefs.current[lesson.id] = h;
                }}
                lesson={lesson}
                phase={phase}
                status={st}
                selected={selectedId === lesson.id}
                onClick={() => {
                  if (st === "locked") nodeRefs.current[lesson.id]?.shake();
                  onSelect(selectedId === lesson.id ? null : lesson.id);
                }}
              />
            </div>
          );
        })}

        {/* Popover da lição selecionada */}
        <AnimatePresence>
          {phase.lessons.map((lesson, i) =>
            selectedId === lesson.id ? (
              <LessonPopover
                key={lesson.id}
                lessonId={lesson.id}
                title={lesson.title}
                code={lesson.code}
                description={lesson.description}
                boss={lesson.kind === "boss"}
                exercises={lesson.exercises.length}
                status={nodeStatuses[i]}
                phase={phase}
                top={points[i].y + (lesson.kind === "boss" ? 42 : 36) + 16}
                arrowX={points[i].x}
                onClose={() => onSelect(null)}
              />
            ) : null,
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function StatusChip({ status }: { status: PhaseStatus }) {
  const map = {
    COMPLETED: { icon: CheckCircle2, text: "Concluída", cls: "bg-white/20 text-white" },
    SKIPPED_BY_DIAGNOSTIC: { icon: BadgeCheck, text: "✓ Nivelado pelo Diagnóstico", cls: "bg-white/25 text-white" },
    CURRENT: { icon: PlayCircle, text: "Recomendada", cls: "bg-white/25 text-white" },
    UNLOCKED_NEXT: { icon: Unlock, text: "Próxima na sequência", cls: "bg-surface-2 text-muted" },
  } as const;
  const m = map[status];
  const Icon = m.icon;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide", m.cls)}>
      {status !== "SKIPPED_BY_DIAGNOSTIC" && <Icon className="h-3 w-3" />}
      {m.text}
    </span>
  );
}

function LessonPopover({
  lessonId,
  title,
  code,
  description,
  boss,
  exercises,
  status,
  phase,
  top,
  arrowX,
  onClose,
}: {
  lessonId: string;
  title: string;
  code: string;
  description: string;
  boss: boolean;
  exercises: number;
  status: NodeStatus;
  phase: Phase;
  top: number;
  arrowX: number;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (ref.current?.contains(t) || t.closest("[aria-expanded='true']")) return;
      onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const pal = nodePalette(status, phase);
  const locked = status === "locked";
  const xp = status === "completed" ? 5 : boss ? 50 : 20;
  const bg = locked ? "rgb(var(--surface))" : pal.bg;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: -8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 480, damping: 30 }}
      className={cn("absolute left-1/2 z-30 w-[300px] max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-2xl p-4", locked && "border-2 border-line")}
      style={{ top, background: bg, boxShadow: "0 18px 40px -12px rgba(0,0,0,.45)" }}
      role="dialog"
      aria-label={title}
    >
      <span
        className={cn("absolute -top-2 h-4 w-4 rotate-45", locked && "border-l-2 border-t-2 border-line")}
        style={{ left: `calc(${arrowX - 160}px + 50% - 8px)`, background: bg }}
      />
      <p className={cn("text-[11px] font-extrabold uppercase tracking-wider", locked ? "text-muted" : "text-white/80")}>
        {boss ? "🏆 Chefão" : `Lição ${code}`} · {exercises} exercícios
      </p>
      <p className={cn("mt-1 text-base font-extrabold leading-snug", locked ? "text-fg" : "text-white")}>{title}</p>
      <p className={cn("mt-1 text-sm", locked ? "text-muted" : "text-white/85")}>{description}</p>

      {status === "skipped" && (
        <p className="mt-2 rounded-lg bg-black/15 px-2.5 py-1.5 text-xs font-bold text-white">
          ✓ Nivelado pelo Diagnóstico — revise se quiser
        </p>
      )}

      <div className="mt-4">
        {locked ? (
          <Button variant="outline" size="md" className="w-full" disabled>
            <Lock className="h-4 w-4" /> Complete a lição anterior
          </Button>
        ) : (
          <Link
            href={`/licao/${lessonId}`}
            className="focus-ring flex h-11 w-full items-center justify-center rounded-2xl border-b-4 bg-white text-sm font-extrabold uppercase tracking-wide transition-transform active:translate-y-1 active:border-b-0"
            style={{ color: pal.bg, borderColor: "rgba(0,0,0,.18)" }}
          >
            {status === "active" ? `Começar +${xp} XP` : status === "completed" ? `Praticar +${xp} XP` : `Revisar +${xp} XP`}
          </Link>
        )}
      </div>
    </motion.div>
  );
}
