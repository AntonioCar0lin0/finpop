"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { ARCHETYPE_ACHIEVEMENTS, ACHIEVEMENTS, DAILY_MISSIONS, type DailyMissionId } from "@/data/gamification";
import { CURRICULUM, findLesson } from "@/data/curriculum";
import { DEMO_ANSWERS } from "@/data/profiles";
import { computeScores, isPhaseComplete, pickWinner } from "@/lib/placement";
import type { LessonResult, ProfileId, Scores } from "@/lib/types";
import { personalize } from "@/lib/personalization";
import { demoDiagnostic, type Diagnostic } from "@/lib/diagnostic-v2";
import { todayKey } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────
// Store global do FinPop (Zustand + persistência localStorage,
// espelhada no banco JSON do servidor via /api/progress)
// ─────────────────────────────────────────────────────────────

export const MAX_HEARTS = 5;
export const REFILL_COST = 50;

interface DailyState {
  date: string;
  xp: number;
  done: DailyMissionId[];
  claimed: DailyMissionId[];
}

interface WeeklyState {
  week: string;
  lessons: number;
  bosses: number;
  xp: number;
  claimed?: string[];
}

export interface LessonOutcome {
  xpEarned: number;
  coinsEarned: number;
  flawless: boolean;
  phaseCompleted: string | null;
  firstTime: boolean;
}

interface FinPopData {
  userId: string;
  name: string;
  theme: "dark" | "light";
  hasOnboarded: boolean;
  source: "quiz" | "demo";
  answers: ProfileId[];
  scores: Scores;
  profile: ProfileId;
  diagnostic: Diagnostic | null;
  archetypeMissionCounts: Record<string, number>;
  viewedProfiles: ProfileId[];
  xp: number;
  coins: number;
  hearts: number;
  streak: number;
  lastActiveDate: string;
  completed: Record<string, LessonResult>;
  flawlessCount: number;
  simulatorUses: number;
  daily: DailyState;
  weekly: WeeklyState;
}

interface FinPopActions {
  setName: (name: string) => void;
  toggleTheme: () => void;
  completeQuiz: (answers: ProfileId[], diagnostic?: Diagnostic) => ProfileId;
  setDemoProfile: (id: ProfileId) => void;
  setDemoCharacter: (id: string) => void;
  completeLesson: (lessonId: string, mistakes: number) => LessonOutcome;
  loseHeart: () => void;
  refillHearts: () => boolean;
  markSimulatorUsed: () => void;
  togglePractical: () => void;
  claimMission: (id: DailyMissionId) => void;
  claimWeeklyMission: (id: string) => void;
  rollover: () => void;
  resetProgress: () => void;
  resetAll: () => void;
}

export type FinPopState = FinPopData & FinPopActions;

const weekKey = (d = new Date()) => {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const wk = Math.ceil(((t.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${wk}`;
};

const yesterday = () => todayKey(-1);

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const initialData = (): FinPopData => {
  const answers = DEMO_ANSWERS.regina;
  return {
    userId: uid(),
    name: "",
    theme: "dark",
    hasOnboarded: false,
    source: "demo",
    answers,
    scores: computeScores(answers),
    profile: "regina",
    diagnostic: null,
    archetypeMissionCounts: {},
    viewedProfiles: [],
    xp: 120,
    coins: 350,
    hearts: MAX_HEARTS,
    streak: 7,
    lastActiveDate: yesterday(),
    completed: {},
    flawlessCount: 0,
    simulatorUses: 0,
    daily: { date: todayKey(), xp: 0, done: [], claimed: [] },
    weekly: { week: weekKey(), lessons: 0, bosses: 0, xp: 120 },
  };
};

const markDone = (daily: DailyState, id: DailyMissionId): DailyState =>
  daily.done.includes(id) ? daily : { ...daily, done: [...daily.done, id] };

export const useFinPopStore = create<FinPopState>()(
  persist(
    (set, get) => ({
      ...initialData(),

      setName: (name) => set({ name: name.trim().slice(0, 24) }),

      toggleTheme: () => set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),

      completeQuiz: (answers, diagnostic) => {
        const scores = computeScores(answers);
        const winner = pickWinner(scores);
        set((s) => ({
          answers,
          scores,
          profile: winner,
          diagnostic: diagnostic ?? null,
          source: "quiz",
          hasOnboarded: true,
          viewedProfiles: s.viewedProfiles.includes(winner) ? s.viewedProfiles : [...s.viewedProfiles, winner],
        }));
        return winner;
      },

      setDemoProfile: (id) => {
        const answers = DEMO_ANSWERS[id];
        set((s) => ({
          answers,
          scores: computeScores(answers),
          profile: id,
          diagnostic: null,
          source: "demo",
          hasOnboarded: true,
          viewedProfiles: s.viewedProfiles.includes(id) ? s.viewedProfiles : [...s.viewedProfiles, id],
        }));
      },

      setDemoCharacter: (id) => {
        const demo = demoDiagnostic(id);
        if (!demo) return;
        const p = demo.educationalProfile;
        // Evita injetar falso alerta de risco ("jordan") para personagens que não têm perfil de risco/aposta
        const cleanAnswers: ProfileId[] = Array(7).fill(p);
        set((s) => ({
          answers: cleanAnswers,
          scores: computeScores(cleanAnswers),
          profile: p,
          diagnostic: demo.diagnostic,
          source: "demo",
          hasOnboarded: true,
          viewedProfiles: s.viewedProfiles.includes(p) ? s.viewedProfiles : [...s.viewedProfiles, p],
        }));
      },

      completeLesson: (lessonId, mistakes) => {
        const s = get();
        const found = findLesson(lessonId);
        const isBoss = found?.lesson.kind === "boss";
        const firstTime = !s.completed[lessonId];
        const flawless = mistakes === 0;

        const base = firstTime ? (isBoss ? 50 : 20) : 5;
        const xpEarned = base + (flawless && firstTime ? 10 : 0);
        const coinsEarned = firstTime ? (isBoss ? 30 : 10) : 2;

        const completed = {
          ...s.completed,
          [lessonId]: s.completed[lessonId] ?? {
            completedAt: new Date().toISOString(),
            mistakes,
            xpEarned,
          },
        };

        // Fase concluída agora?
        let phaseCompleted: string | null = null;
        if (found && firstTime && isPhaseComplete(found.phase.id, completed)) phaseCompleted = found.phase.id;

        // Ofensiva
        const today = todayKey();
        let streak = s.streak;
        if (s.lastActiveDate !== today) streak = s.lastActiveDate === yesterday() ? s.streak + 1 : 1;

        let daily = { ...s.daily, xp: s.daily.xp + xpEarned };
        if (flawless) daily = markDone(daily, "flawless");
        if (daily.xp >= 50) daily = markDone(daily, "xp50");

        set({
          completed,
          xp: s.xp + xpEarned,
          coins: s.coins + coinsEarned,
          streak,
          lastActiveDate: today,
          flawlessCount: s.flawlessCount + (flawless ? 1 : 0),
          daily,
          weekly: {
            ...s.weekly,
            lessons: s.weekly.lessons + 1,
            bosses: s.weekly.bosses + (isBoss ? 1 : 0),
            xp: s.weekly.xp + xpEarned,
          },
        });

        return { xpEarned, coinsEarned, flawless, phaseCompleted, firstTime };
      },

      loseHeart: () => set((s) => ({ hearts: Math.max(0, s.hearts - 1) })),

      refillHearts: () => {
        const s = get();
        if (s.coins < REFILL_COST) return false;
        set({ hearts: MAX_HEARTS, coins: s.coins - REFILL_COST });
        return true;
      },

      markSimulatorUsed: () =>
        set((s) => ({
          simulatorUses: s.simulatorUses + 1,
          daily: markDone(s.daily, "simulator"),
        })),

      togglePractical: () =>
        set((s) => {
          if (s.daily.claimed.includes("practical")) return s;
          const done = s.daily.done.includes("practical")
            ? s.daily.done.filter((d) => d !== "practical")
            : [...s.daily.done, "practical" as const];
          return { daily: { ...s.daily, done } };
        }),

      claimMission: (id) => {
        const s = get();
        if (!s.daily.done.includes(id) || s.daily.claimed.includes(id)) return;
        const m = DAILY_MISSIONS.find((x) => x.id === id);
        if (!m) return;
        const xp = m.reward.xp ?? 0;
        const archetype = personalize(s.profile,s.diagnostic).id;
        const counts = s.archetypeMissionCounts ?? {};
        set({
          archetypeMissionCounts: id==="practical" && s.source==="quiz" ? {...counts,[archetype]:(counts[archetype]??0)+1}:counts,
          xp: s.xp + xp,
          coins: s.coins + (m.reward.coins ?? 0),
          daily: { ...s.daily, claimed: [...s.daily.claimed, id] },
          weekly: { ...s.weekly, xp: s.weekly.xp + xp },
        });
      },

      claimWeeklyMission: (id) => {
        const s = get();
        const claimed = s.weekly.claimed ?? [];
        if (claimed.includes(id)) return;
        set({
          xp: s.xp + 30,
          coins: s.coins + 50,
          weekly: {
            ...s.weekly,
            xp: s.weekly.xp + 30,
            claimed: [...claimed, id],
          },
        });
      },

      rollover: () => {
        const s = get();
        const today = todayKey();
        const patch: Partial<FinPopData> = {};
        if (s.daily.date !== today) {
          patch.daily = { date: today, xp: 0, done: [], claimed: [] };
          patch.hearts = MAX_HEARTS; // vidas recarregam a cada novo dia
        }
        const wk = weekKey();
        if (s.weekly.week !== wk) patch.weekly = { week: wk, lessons: 0, bosses: 0, xp: 0 };
        // Ofensiva quebrada se ficou mais de 1 dia sem atividade
        if (s.lastActiveDate !== today && s.lastActiveDate !== yesterday()) {
          patch.streak = 0;
        }
        if (Object.keys(patch).length) set(patch);
      },

      resetProgress: () => {
        const fresh = initialData();
        set((s) => ({
          completed: {},
          archetypeMissionCounts: {},
          xp: fresh.xp,
          coins: fresh.coins,
          hearts: fresh.hearts,
          streak: fresh.streak,
          lastActiveDate: fresh.lastActiveDate,
          flawlessCount: 0,
          simulatorUses: 0,
          daily: fresh.daily,
          weekly: fresh.weekly,
          userId: s.userId,
        }));
      },

      resetAll: () => set({ ...initialData() }),
    }),
    {
      name: "finpop-store-v1",
      version: 3,
      migrate: (persisted) => ({ ...(persisted as FinPopData), diagnostic: (persisted as FinPopData).diagnostic ?? null, archetypeMissionCounts: (persisted as FinPopData).archetypeMissionCounts ?? {} }),
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const data: Partial<FinPopState> = { ...s };
        for (const k of Object.keys(data) as (keyof FinPopState)[]) {
          if (typeof data[k] === "function") delete data[k];
        }
        return data as FinPopData;
      },
    },
  ),
);

// ── Seletores derivados ─────────────────────────────────────
export function getUnlockedAchievements(s: FinPopData): Set<string> {
  const ids = new Set<string>();
  const done = Object.keys(s.completed);
  if (s.hasOnboarded) ids.add("diagnostico");
  if (done.length >= 1) ids.add("primeira-licao");
  if (s.flawlessCount >= 1) ids.add("sem-erros");
  if (done.some((id) => id.endsWith("-boss"))) ids.add("chefao");
  if (s.streak >= 7) ids.add("ofensiva-7");
  if (s.simulatorUses >= 1) ids.add("simulador");
  for (const p of CURRICULUM) if (isPhaseComplete(p.id, s.completed)) ids.add(p.id);
  if (s.viewedProfiles.length >= 5) ids.add("camaleao");
  if (done.length >= 10) ids.add("maratona");
  if (s.coins >= 500) ids.add("rico");
  if (CURRICULUM.every((p) => isPhaseComplete(p.id, s.completed))) ids.add("lenda");
  for(const a of ARCHETYPE_ACHIEVEMENTS) if(a.lessons.every(id=>s.completed[id])&&(s.archetypeMissionCounts?.[a.archetype]??0)>=a.missions)ids.add(a.id);
  return new Set([...ACHIEVEMENTS,...ARCHETYPE_ACHIEVEMENTS].filter((a) => ids.has(a.id)).map((a) => a.id));
}

export type { FinPopData };
