"use client";

import { motion } from "framer-motion";
import { BookOpen, CalendarDays, Check, Crown, Flame, Gem, Gift, Lock, Medal, Zap } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DailyMissions } from "@/components/layout/DailyMissions";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ARCHETYPE_ACHIEVEMENTS, ACHIEVEMENTS, LEAGUE_SEED, WEEKLY_MISSIONS } from "@/data/gamification";
import { ARCHETYPES } from "@/data/archetypes-v2";
import { ALL_LESSONS } from "@/data/curriculum";
import { PROFILES } from "@/data/profiles";
import { burst } from "@/lib/confetti";
import { cn } from "@/lib/utils";
import { getUnlockedAchievements, useFinPopStore } from "@/store/useFinPopStore";
import { personalize } from "@/lib/personalization";

interface Row {
  id: string;
  name: string;
  xp: number;
  emoji: string;
  isMe: boolean;
}

export function AchievementsView() {
  const state = useFinPopStore();
  const experience = personalize(state.profile,state.diagnostic,state.xp);
  const unlocked = useMemo(() => getUnlockedAchievements(state), [state]);
  const done = Object.keys(state.completed).length;
  const [rows, setRows] = useState<Row[] | null>(null);
  const me: Row = { id: state.userId, name: state.name || "Você", xp: state.weekly.xp, emoji: experience.emoji, isMe: true };

  useEffect(() => {
    let alive = true;
    // Pequeno atraso para o sync salvar o XP mais recente antes de ler o ranking
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/leaderboard?userId=${encodeURIComponent(state.userId)}`);
        const json = (await res.json()) as { rows: Row[] };
        if (alive) setRows(json.rows);
      } catch {
        if (alive) setRows(null);
      }
    }, 1200);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [state.userId]);

  // Garante que o "eu" no ranking reflete o estado local mais recente
  const base = (rows ?? LEAGUE_SEED.map((s, i) => ({ id: `seed-${i}`, ...s, isMe: false }))).filter((r) => !r.isMe);
  const league = [...base, me].sort((a, b) => b.xp - a.xp);
  const myPos = league.findIndex((r) => r.isMe) + 1;

  const metric = (m: (typeof WEEKLY_MISSIONS)[number]["metric"]) =>
    m === "lessons" ? state.weekly.lessons : m === "bosses" ? state.weekly.bosses : m === "xp" ? state.weekly.xp : state.streak;

  const stats = [
    { label: "XP total", value: state.xp, icon: Zap, color: "#F59E0B" },
    { label: "Ofensiva", value: `${state.streak} dias`, icon: Flame, color: "#F59E0B" },
    { label: "Lições", value: `${done}/${ALL_LESSONS.length}`, icon: BookOpen, color: "#10B981" },
    { label: "FinCoins", value: state.coins, icon: Gem, color: "#0EA5E9" },
  ];

  return (
    <div className="flex flex-col gap-8">
      <header>
        <p className="eyebrow">Conquistas & Ranking</p>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Sua estante de troféus</h1>
        <p className="text-sm text-muted">{experience.emoji} {experience.name} · {experience.current.title} · Foco: {experience.focus}</p>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="card flex items-center gap-3 p-3.5">
              <Icon className="h-6 w-6 shrink-0" style={{ color: s.color }} />
              <div className="min-w-0">
                <p className="truncate text-lg font-extrabold tabular-nums">{s.value}</p>
                <p className="text-[11px] font-bold uppercase tracking-wide text-muted">{s.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Missões do Dia (visível em telas < xl onde a RightSidebar está oculta) ── */}
      <div className="xl:hidden">
        <DailyMissions />
      </div>

      {/* ── Missões da semana ── */}
      <section className="card p-5">
        <h2 className="mb-4 flex items-center gap-2 text-base font-extrabold">
          <CalendarDays className="h-5 w-5 text-violet-400" /> Missões da semana
        </h2>
        <ul className="flex flex-col gap-4">
          {WEEKLY_MISSIONS.map((m) => {
            const v = Math.min(metric(m.metric), m.target);
            const complete = v >= m.target;
            const claimed = (state.weekly.claimed ?? []).includes(m.id);
            return (
              <li key={m.id} className="flex items-center gap-4">
                <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl", complete ? "bg-amber-500/15" : "bg-surface-2")}>
                  {complete ? "🏅" : "🎯"}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex items-baseline justify-between gap-2">
                    <p className={cn("truncate text-sm font-extrabold", claimed && "text-muted line-through")}>{m.title}</p>
                    <span className="shrink-0 text-xs font-extrabold tabular-nums text-muted">
                      {v}/{m.target}
                    </span>
                  </div>
                  <ProgressBar value={(v / m.target) * 100} color={complete ? "#F59E0B" : "#8B5CF6"} height={12} label={m.title} />
                  <p className="mt-1 text-[11px] font-bold text-amber-600 dark:text-amber-500">
                    Recompensa: {m.reward.includes("FinCoins") ? `${m.reward} · +30 XP` : `${m.reward} · +30 XP · +50 💎`}
                  </p>
                </div>
                {complete && !claimed && (
                  <motion.button
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    onClick={() => {
                      state.claimWeeklyMission(m.id);
                      burst(["#F59E0B", "#10B981", "#0EA5E9"]);
                    }}
                    className="focus-ring flex shrink-0 items-center gap-1 rounded-lg border-b-2 border-amber-700 bg-amber-500 px-2.5 py-1.5 text-[10px] font-extrabold uppercase text-white active:translate-y-0.5 active:border-b-0"
                  >
                    <Gift className="h-3.5 w-3.5" /> Resgatar
                  </motion.button>
                )}
                {claimed && (
                  <span className="flex shrink-0 items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-[10px] font-extrabold uppercase text-emerald-500">
                    <Check className="h-3.5 w-3.5" strokeWidth={3} /> Resgatado
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* ── Badges ── */}
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="flex items-center gap-2 text-base font-extrabold">
            <Medal className="h-5 w-5 text-amber-500" /> Badges
          </h2>
          <span className="text-xs font-extrabold tabular-nums text-muted">
            {ACHIEVEMENTS.filter(a=>unlocked.has(a.id)).length}/{ACHIEVEMENTS.length} desbloqueadas
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {ACHIEVEMENTS.map((a, i) => {
            const on = unlocked.has(a.id);
            const Icon = a.icon;
            return (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.03 }}
                className={cn("card flex flex-col items-center gap-2 border-b-4 p-4 text-center", !on && "opacity-55")}
                style={on ? { borderColor: `${a.color}66` } : undefined}
              >
                <div
                  className="relative flex h-16 w-16 items-center justify-center rounded-2xl"
                  style={on ? { background: `linear-gradient(145deg, ${a.color}, ${a.color}bb)`, boxShadow: `0 5px 0 ${a.color}55` } : { background: "rgb(var(--surface-2))" }}
                >
                  <Icon className={cn("h-8 w-8", on ? "text-white" : "text-subtle")} strokeWidth={2.4} />
                  {!on && (
                    <span className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-surface bg-line-strong">
                      <Lock className="h-3 w-3 text-surface" />
                    </span>
                  )}
                </div>
                <p className="text-sm font-extrabold leading-tight">{a.title}</p>
                <p className="text-[11px] font-semibold leading-snug text-muted">{a.description}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="card p-5 space-y-3">
        <h2 className="font-extrabold">Conquistas do multiverso</h2>
        <p className="text-sm text-muted">As missões práticas contam quando resgatadas no diagnóstico real, não na simulação.</p>
        {[...ARCHETYPE_ACHIEVEMENTS].sort((a,b)=>Number(b.archetype===experience.id)-Number(a.archetype===experience.id)).map(a=>{
          const done=a.lessons.filter(id=>state.completed[id]).length;
          const count=Math.min(a.missions,state.archetypeMissionCounts?.[a.archetype]??0);
          const totalSteps = a.lessons.length + a.missions;
          return (
            <div key={a.id} className="rounded-xl border border-line p-3">
              <p className="font-bold">
                {unlocked.has(a.id) ? "🏆" : "🔒"} {a.title} · {ARCHETYPES.find((x) => x[0] === a.archetype)?.[1]}
              </p>
              <p className="text-xs text-muted">{a.lessons.map((id) => ALL_LESSONS.find((l) => l.id === id)?.title ?? id).join(" + ")}</p>
              <p className="mt-1 text-sm">
                Lições {done}/{a.lessons.length} · Missões {count}/{a.missions}
              </p>
              <ProgressBar value={((done + count) / totalSteps) * 100} color={experience.color} height={8} label={a.title} />
            </div>
          );
        })}
      </section>
      {/* ── Ranking ── */}
      <section className="card overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b-2 border-line bg-gradient-to-r from-emerald-500/15 to-transparent p-5">
          <div>
            <h2 className="flex items-center gap-2 text-base font-extrabold">
              <Crown className="h-5 w-5 text-emerald-500" /> Liga Esmeralda
            </h2>
            <p className="text-xs font-semibold text-muted">Top 5 sobem para a Liga Safira no domingo.</p>
          </div>
          <span className="shrink-0 rounded-xl bg-emerald-500 px-3 py-1.5 text-sm font-extrabold text-white">#{myPos}</span>
        </div>
        <ol>
          {league.map((r, i) => (
            <li
              key={r.id}
              className={cn(
                "flex items-center gap-3 border-b border-line px-5 py-2.5 last:border-b-0",
                r.isMe && "bg-violet-500/10",
                i === 4 && "border-b-2 border-dashed border-emerald-500/50",
              )}
            >
              <span
                className={cn(
                  "w-6 text-center text-sm font-extrabold tabular-nums",
                  i === 0 ? "text-amber-500" : i === 1 ? "text-slate-400" : i === 2 ? "text-orange-600" : "text-muted",
                )}
              >
                {i + 1}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2 text-lg">{r.emoji}</span>
              <span className={cn("flex-1 truncate text-sm font-bold", r.isMe && "font-extrabold text-violet-500 dark:text-violet-300")}>
                {r.name}
                {r.isMe && " (você)"}
              </span>
              <span className="text-sm font-extrabold tabular-nums text-muted">{r.xp} XP</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
