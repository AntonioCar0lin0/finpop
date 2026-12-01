"use client";

import { motion } from "framer-motion";
import { AlertTriangle, ArrowRight, Check, Eye, Lock, RotateCcw, Share2, ShieldCheck, Target } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/ui/toaster";
import { useDemoCharacterSwitch, useDemoSwitch } from "@/components/layout/DemoSwitcher";
import { getPhase } from "@/data/curriculum";
import { getEvolution, PROFILE_LIST, PROFILES } from "@/data/profiles";
import { hasRiskTendency, scoresToPercent } from "@/lib/placement";
import { PROFILE_IDS } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useFinPopStore } from "@/store/useFinPopStore";
import { learningPlan } from "@/lib/learning-plan";
import { personalize } from "@/lib/personalization";
import { PopRadar } from "./PopRadar";
import { CharacterPicker, MultiverseResult } from "@/components/quiz/Multiverse";
import { CHARACTERS } from "@/data/archetypes-v2";
import { ProfileAvatar } from "./ProfileAvatar";

export function ProfileView() {
  const diagnostic = useFinPopStore((s) => s.diagnostic);
  const profileId = useFinPopStore((s) => s.profile);
  const scores = useFinPopStore((s) => s.scores);
  const xp = useFinPopStore((s) => s.xp);
  const name = useFinPopStore((s) => s.name);
  const source = useFinPopStore((s) => s.source);
  const push = useToast((s) => s.push);
  const switchTo = useDemoSwitch();

  const p = PROFILES[profileId];
  const pct = scoresToPercent(scores);
  const top3 = [...PROFILE_IDS].sort((a, b) => pct[b] - pct[a]).slice(0, 3);
  const evo = getEvolution(p, xp);
  const phase = getPhase(p.recommendedPhaseId);
  const risk = hasRiskTendency(profileId, scores);

  const share = async () => {
    const text = `Meu Perfil Pop financeiro no FinPop é ${p.character} — ${p.archetype}! “${p.tagline}” ${p.emoji}\nTop 3: ${top3
      .map((id) => `${PROFILES[id].character} ${pct[id]}%`)
      .join(" · ")}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Meu Perfil Pop · FinPop", text });
        return;
      }
      await navigator.clipboard.writeText(text);
      push({ emoji: "📋", title: "Copiado!", description: "Cole nos stories ou no grupo da turma.", color: p.color });
    } catch {
      push({ emoji: "⚠️", title: "Não foi possível compartilhar", description: "Seu navegador bloqueou a ação." });
    }
  };

  const completed = useFinPopStore((s) => s.completed);
  const experience = personalize(profileId, diagnostic, xp);
  const plan = diagnostic ? learningPlan(diagnostic, completed, scores) : null;
  const nextPhase = plan?.phases.find((ph) => ph.lessons.some((l) => l.id === plan.active)) ?? plan?.phases[0] ?? phase;
  const primary = CHARACTERS.find((c) => c.id === diagnostic?.matches[0]?.id);
  const switchCharacter = useDemoCharacterSwitch();

  const selectCharacterAndScroll = (id: string) => {
    switchCharacter(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (diagnostic)
    return (
      <div className="flex flex-col gap-6">
        <header className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Meu Perfil Pop</p>
            <h1 className="text-2xl font-extrabold sm:text-3xl">
              {name ? `${name}, você é` : "Você é"} {experience.name}
            </h1>
          </div>
          <Link
            href="/diagnostico"
            className="focus-ring flex shrink-0 items-center gap-1.5 rounded-xl border-2 border-b-4 border-line bg-surface px-3 py-2 text-xs font-extrabold uppercase text-muted hover:bg-surface-2 hover:text-fg"
          >
            <RotateCcw className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Refazer diagnóstico</span>
            <span className="sm:hidden">Refazer</span>
          </Link>
        </header>

        {source === "demo" && (
          <p className="flex items-center gap-2 rounded-xl bg-violet-500/10 px-3 py-2 text-xs font-bold text-violet-600 dark:text-violet-400">
            <Eye className="h-4 w-4 shrink-0" /> Perfil simulado pelo Modo Apresentação Acadêmica
          </p>
        )}

        <MultiverseResult diagnostic={diagnostic} />

        {/* ── Trilha recomendada + compartilhamento ── */}
        <section className="card flex flex-col gap-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold">Sua trilha de aprendizagem</h2>
              <p className="text-xs font-semibold text-muted">
                Nível {experience.current.level} · {experience.current.title} · {xp} XP
              </p>
            </div>
            <button
              type="button"
              className="focus-ring inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-line bg-surface px-3.5 py-2 text-xs font-extrabold uppercase tracking-wide text-fg hover:bg-surface-2 active:translate-y-0.5 active:border-b-2"
              onClick={async () => {
                const text = `Meu match FinPop: ${primary?.name ?? "Multiverso"} (${experience.archetype})! ${primary?.tagline ?? ""}`;
                try {
                  if (navigator.share) {
                    await navigator.share({ title: "Meu Perfil Pop · FinPop", text });
                    return;
                  }
                  await navigator.clipboard.writeText(text);
                  push({
                    emoji: "📋",
                    title: "Copiado!",
                    description: "Cole nos stories ou no grupo da turma.",
                    color: experience.color,
                  });
                } catch {
                  push({
                    emoji: "⚠️",
                    title: "Não foi possível compartilhar",
                    description: "Tente novamente.",
                    color: experience.color,
                  });
                }
              }}
            >
              <Share2 className="h-4 w-4" /> Compartilhar perfil
            </button>
          </div>

          <div className="rounded-xl p-3.5" style={{ background: `${nextPhase.color}18` }}>
            <p className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: nextPhase.color }}>
              Próxima fase priorizada para você
            </p>
            <p className="mt-1 text-sm font-extrabold">
              {nextPhase.emoji} {nextPhase.code}: {nextPhase.title}
            </p>
          </div>

          {(plan?.risk ?? risk) && (
            <div className="flex gap-2 rounded-xl border-2 border-amber-500/50 bg-amber-500/10 p-3 text-xs font-semibold">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
              Tendência a risco detectada: a Blindagem Anti-Golpe (Fase 2.5) foi priorizada na sua trilha!
            </div>
          )}

          <Link
            href="/trilha"
            className="focus-ring flex h-12 w-full items-center justify-center gap-2 rounded-2xl border-b-4 text-sm font-extrabold uppercase tracking-wide text-white hover:brightness-110 active:translate-y-1 active:border-b-0"
            style={{ background: experience.theme.color, borderColor: experience.theme.secondary }}
          >
            Continuar minha trilha <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        {/* ── Seu desenvolvimento + Evolução ── */}
        <div className="grid gap-4 sm:grid-cols-2">
          <section className="card p-5">
            <h3 className="mb-2 flex items-center gap-2 text-base font-extrabold">
              <ShieldCheck className="h-5 w-5 text-emerald-500" /> Potencial
            </h3>
            <p className="text-sm font-semibold text-muted">{experience.strength}</p>
          </section>
          <section className="card p-5">
            <h3 className="mb-2 flex items-center gap-2 text-base font-extrabold">
              <AlertTriangle className="h-5 w-5 text-rose-500" /> Ponto de atenção
            </h3>
            <p className="text-sm font-semibold text-muted">{experience.warning}</p>
          </section>
        </div>

        <section className="card p-5" style={{ borderColor: `${experience.color}55` }}>
          <h3 className="flex items-center gap-2 text-base font-extrabold">
            <Target className="h-5 w-5 text-amber-500" /> Missão prática do seu arquétipo
          </h3>
          <p className="mt-1.5 text-sm font-semibold">{experience.mission}</p>

          <h3 className="mt-5 text-base font-extrabold">Evolução do arquétipo</h3>
          <p className="text-xs text-muted">Ganhe XP nas lições para evoluir seu perfil.</p>
          <ol className="mt-4 grid gap-3 sm:grid-cols-3">
            {experience.evolution.map((lvl) => {
              const reached = xp >= lvl.minXp;
              const current = experience.current.level === lvl.level;
              return (
                <li
                  key={lvl.level}
                  className={cn(
                    "relative rounded-2xl border-2 border-b-4 p-4",
                    current ? "" : reached ? "border-line" : "border-dashed border-line opacity-70",
                  )}
                  style={current ? { borderColor: experience.color, background: `${experience.color}12` } : undefined}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider" style={{ color: reached ? experience.color : undefined }}>
                      Nível {lvl.level}
                    </span>
                    {reached ? (
                      <Check className="h-4 w-4" style={{ color: experience.color }} strokeWidth={3} />
                    ) : (
                      <Lock className="h-4 w-4 text-subtle" />
                    )}
                  </div>
                  <p className="mt-2 text-sm font-extrabold leading-snug">{lvl.title}</p>
                  <p className="mt-1 text-xs font-bold tabular-nums text-muted">{lvl.minXp} XP</p>
                  {current && (
                    <span
                      className="absolute -top-2.5 right-3 rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase text-white"
                      style={{ background: experience.color }}
                    >
                      Você
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        <section id="explorar" className="card scroll-mt-24 p-5">
          <h2 className="mb-3 text-base font-extrabold">Explore os 15 arquétipos e 151 personagens</h2>
          <CharacterPicker activeId={primary?.id} onSelect={selectCharacterAndScroll} />
        </section>
      </div>
    );

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Meu Perfil Pop</p>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{name ? `${name}, você é` : "Você é"} {p.character}</h1>
        </div>
        <Link
          href="/diagnostico"
          className="focus-ring flex shrink-0 items-center gap-1.5 rounded-xl border-2 border-b-4 border-line px-3 py-2 text-xs font-extrabold uppercase text-muted hover:bg-surface-2 hover:text-fg"
        >
          <RotateCcw className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Refazer diagnóstico</span>
          <span className="sm:hidden">Refazer</span>
        </Link>
      </header>

      {source === "demo" && (
        <p className="flex items-center gap-2 rounded-xl bg-violet-500/10 px-3 py-2 text-xs font-bold text-violet-400">
          <Eye className="h-4 w-4 shrink-0" /> Perfil simulado pelo Modo Apresentação Acadêmica
        </p>
      )}

      {/* ── Card estilo Spotify Wrapped ── */}
      <motion.section
        key={profileId}
        initial={{ opacity: 0, y: 20, rotate: -1 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="relative overflow-hidden rounded-[28px] p-6 text-white shadow-2xl sm:p-8"
        style={{ background: `linear-gradient(150deg, ${p.gradient[0]} 0%, ${p.colorDark} 55%, #0b0f1a 120%)` }}
        aria-label="Card compartilhável do Perfil Pop"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-black/20 blur-3xl" />
        <span className="pointer-events-none absolute -bottom-8 -right-4 select-none text-[180px] leading-none opacity-15" aria-hidden>
          {p.emoji}
        </span>

        <div className="relative flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-white/80">FinPop Wrapped · 2026</span>
          <span className="rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-extrabold uppercase">Nv.{evo.current.level}</span>
        </div>

        <div className="relative mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="rounded-full bg-white/15 p-2 backdrop-blur">
            <ProfileAvatar id={profileId} size={108} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-widest text-white/75">Seu arquétipo</p>
            <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl">{p.character}</h2>
            <p className="text-sm font-bold text-white/85">
              {p.archetype} · também conhecido como {p.altCharacter}
            </p>
          </div>
        </div>

        <p className="relative mt-6 text-xl font-extrabold leading-snug sm:text-2xl">“{p.tagline}”</p>

        <div className="relative mt-6 space-y-2.5">
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-white/75">Seu top 3 comportamental</p>
          {top3.map((id, i) => (
            <div key={id} className="flex items-center gap-3">
              <span className="w-5 text-lg font-extrabold">{i + 1}</span>
              <span className="w-32 truncate text-sm font-bold sm:w-40">
                {PROFILES[id].emoji} {PROFILES[id].character}
              </span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/20">
                <motion.div
                  className="h-full rounded-full bg-white"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(pct[id], 2)}%` }}
                  transition={{ delay: 0.2 + i * 0.12, duration: 0.7 }}
                />
              </div>
              <span className="w-10 text-right text-sm font-extrabold tabular-nums">{pct[id]}%</span>
            </div>
          ))}
        </div>

        <div className="relative mt-6 flex items-center justify-between gap-3">
          <span className="text-xs font-bold text-white/70">{evo.current.title}</span>
          <button
            onClick={share}
            className="focus-ring flex items-center gap-2 rounded-2xl border-b-4 border-black/20 bg-white px-4 py-2.5 text-xs font-extrabold uppercase tracking-wide active:translate-y-1 active:border-b-0"
            style={{ color: p.colorDark }}
          >
            <Share2 className="h-4 w-4" /> Compartilhar
          </button>
        </div>
      </motion.section>

      {/* ── Radar + diagnóstico ── */}
      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
        <section className="card p-4">
          <h3 className="px-2 pt-1 text-base font-extrabold">Radar dos 5 eixos</h3>
          <p className="px-2 text-xs text-muted">Quanto de cada personagem apareceu nas suas respostas.</p>
          <PopRadar scores={scores} active={profileId} height={290} />
        </section>
        <section className="card flex flex-col gap-4 p-5">
          <div>
            <h3 className="text-base font-extrabold">Diagnóstico</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">{p.diagnosis}</p>
          </div>
          <div className="rounded-xl p-3" style={{ background: `${phase.color}18` }}>
            <p className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: phase.color }}>
              Começar aqui — recomendado para você
            </p>
            <p className="mt-1 text-sm font-extrabold">
              {phase.emoji} {phase.code}: {phase.title}
            </p>
            <Link href="/trilha" className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold uppercase" style={{ color: phase.color }}>
              Ir para a trilha <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {risk && (
            <div className="flex gap-2 rounded-xl border-2 border-amber-500/50 bg-amber-500/10 p-3 text-xs font-semibold">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
              Tendência a risco detectada: a Blindagem Anti-Golpe (Fase 2.5) está recomendada para você também.
            </div>
          )}
        </section>
      </div>

      {/* ── Pontos fortes / cegos ── */}
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="card p-5">
          <h3 className="mb-3 flex items-center gap-2 text-base font-extrabold">
            <ShieldCheck className="h-5 w-5 text-emerald-500" /> Pontos fortes
          </h3>
          <ul className="space-y-2.5">
            {p.strengths.map((s) => (
              <li key={s} className="flex gap-2 text-sm font-semibold">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" strokeWidth={3} /> {s}
              </li>
            ))}
          </ul>
        </section>
        <section className="card p-5">
          <h3 className="mb-3 flex items-center gap-2 text-base font-extrabold">
            <Eye className="h-5 w-5 text-rose-500" /> Pontos cegos
          </h3>
          <ul className="space-y-2.5">
            {p.blindSpots.map((s) => (
              <li key={s} className="flex gap-2 text-sm font-semibold">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" /> {s}
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* ── Evolução do personagem ── */}
      <section className="card p-5">
        <h3 className="text-base font-extrabold">Evolução do personagem</h3>
        <p className="text-xs text-muted">Ganhe XP nas lições para evoluir seu arquétipo.</p>
        <ol className="mt-5 grid gap-3 sm:grid-cols-3">
          {p.evolution.map((lvl) => {
            const reached = xp >= lvl.minXp;
            const current = evo.current.level === lvl.level;
            return (
              <li
                key={lvl.level}
                className={cn("relative rounded-2xl border-2 border-b-4 p-4", current ? "" : reached ? "border-line" : "border-dashed border-line opacity-70")}
                style={current ? { borderColor: p.color, background: `${p.color}12` } : undefined}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider" style={{ color: reached ? p.color : undefined }}>
                    Nível {lvl.level}
                  </span>
                  {reached ? <Check className="h-4 w-4" style={{ color: p.color }} strokeWidth={3} /> : <Lock className="h-4 w-4 text-subtle" />}
                </div>
                <p className="mt-2 text-sm font-extrabold leading-snug">{lvl.title}</p>
                <p className="mt-1 text-xs font-bold tabular-nums text-muted">{lvl.minXp} XP</p>
                {current && (
                  <span className="absolute -top-2.5 right-3 rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase text-white" style={{ background: p.color }}>
                    Você
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      {/* ── Explorar catálogo ── */}
      <section id="explorar" className="scroll-mt-24">
        <h3 className="mb-3 text-base font-extrabold">Explore o catálogo de personagens</h3>
        <CharacterPicker onSelect={selectCharacterAndScroll} />
      </section>
    </div>
  );
}
