"use client";

import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { Bot, CheckCircle2, Flag, Gem, Heart, HeartCrack, Lightbulb, Loader2, Sparkles, Target, Timer, X, XCircle, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FormattedAiText } from "@/components/mentor/MentorView";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ProgressBar } from "@/components/ui/progress-bar";
import { findLesson } from "@/data/curriculum";
import { personalizedCanOpen } from "@/lib/learning-plan";
import { personalize } from "@/lib/personalization";
import { PROFILES } from "@/data/profiles";
import type { AiLessonContext, AiResponsePayload } from "@/lib/ai-mentor";
import { burst, celebrate } from "@/lib/confetti";
import { checkAnswer, correctAnswerText, EXERCISE_LABEL, isAnswerReady } from "@/lib/exercise";
import { canOpenLesson } from "@/lib/placement";
import type { Exercise, ExerciseResponse } from "@/lib/types";
import { cn } from "@/lib/utils";
import { MAX_HEARTS, REFILL_COST, useFinPopStore, type LessonOutcome } from "@/store/useFinPopStore";
import { ExerciseView, type Verdict } from "./ExerciseView";

const PRAISE = ["Mandou bem!", "Perfeito!", "Isso aí!", "Arrasou!", "Na mosca!", "Mente financeira!"];

export function LessonPlayer({ lessonId }: { lessonId: string }) {
  const router = useRouter();
  const found = useMemo(() => findLesson(lessonId), [lessonId]);

  const profile = useFinPopStore((s) => s.profile);
  const diagnostic = useFinPopStore(s=>s.diagnostic);
  const experience = personalize(profile,diagnostic);
  const scores = useFinPopStore((s) => s.scores);
  const userName = useFinPopStore((s) => s.name);
  const xp = useFinPopStore((s) => s.xp);
  const completed = useFinPopStore((s) => s.completed);
  const hearts = useFinPopStore((s) => s.hearts);
  const coins = useFinPopStore((s) => s.coins);
  const loseHeart = useFinPopStore((s) => s.loseHeart);
  const refillHearts = useFinPopStore((s) => s.refillHearts);
  const completeLesson = useFinPopStore((s) => s.completeLesson);

  const [allowed] = useState(() => diagnostic ? personalizedCanOpen(lessonId,diagnostic,completed,scores) : canOpenLesson(lessonId, profile, completed, scores));
  const [queue, setQueue] = useState<Exercise[]>(() => found?.lesson.exercises ?? []);
  const [pos, setPos] = useState(0);
  const [response, setResponse] = useState<ExerciseResponse>(null);
  const [verdict, setVerdict] = useState<Verdict>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [requeued, setRequeued] = useState<Set<string>>(new Set());
  const [outcome, setOutcome] = useState<LessonOutcome | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [praise, setPraise] = useState(PRAISE[0]);
  const [aiHint, setAiHint] = useState<string | null>(null);
  const [aiExplain, setAiExplain] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState<"hint" | "explain" | null>(null);
  const startedAt = useRef(Date.now());
  const shake = useAnimationControls();

  useEffect(() => {
    if (!found || !allowed) router.replace("/trilha");
  }, [found, allowed, router]);

  const total = found?.lesson.exercises.length ?? 1;
  const current = queue[pos];
  const ready = current ? isAnswerReady(current, response) : false;

  const check = useCallback(() => {
    if (!current || !ready || verdict) return;
    const ok = checkAnswer(current, response);
    setVerdict(ok ? "correct" : "wrong");
    if (ok) {
      setCorrectCount((c) => c + 1);
      setPraise(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
    } else {
      setMistakes((m) => m + 1);
      loseHeart();
      void shake.start({ x: [0, -12, 12, -9, 9, -4, 0], transition: { duration: 0.45 } });
      // Estilo Duolingo: o exercício errado volta no fim da fila (uma vez)
      if (!requeued.has(current.id)) {
        setRequeued((s) => new Set(s).add(current.id));
        setQueue((q) => [...q, current]);
      }
    }
  }, [current, ready, verdict, response, loseHeart, shake, requeued]);

  const next = useCallback(() => {
    if (!verdict || !found) return;
    const heartsNow = useFinPopStore.getState().hearts;
    if (verdict === "wrong" && heartsNow <= 0) {
      setGameOver(true);
      return;
    }
    if (pos + 1 >= queue.length) {
      const result = completeLesson(lessonId, mistakes);
      setOutcome(result);
      const p = found.phase;
      if (result.phaseCompleted) celebrate([p.color, "#F59E0B", "#10B981", "#ffffff"]);
      else burst([p.color, "#10B981", "#F59E0B"]);
      return;
    }
    setPos((p) => p + 1);
    setResponse(null);
    setVerdict(null);
    setAiHint(null);
    setAiExplain(null);
  }, [verdict, found, pos, queue.length, completeLesson, lessonId, mistakes]);

  const askLessonAi = useCallback(
    async (mode: "lesson_hint" | "lesson_explain") => {
      if (!current || !found || aiLoading) return;
      setAiLoading(mode === "lesson_hint" ? "hint" : "explain");

      const formatUserResponse = (): string => {
        if (response === null || response === undefined) return "";
        if (current.type === "MYTH_OR_TRUTH") return response ? "É VERDADE" : "É MITO";
        if ("options" in current) {
          if (Array.isArray(response)) {
            return response.map((id) => current.options.find((o) => o.id === id)?.text ?? id).join(" + ");
          }
          return current.options.find((o) => o.id === response)?.text ?? String(response);
        }
        return String(response);
      };

      const lessonContext: AiLessonContext = {
        lessonId,
        lessonTitle: found.lesson.title,
        exerciseId: current.id,
        exerciseType: current.type,
        prompt: current.prompt,
        context: current.context,
        statement: current.type === "MYTH_OR_TRUTH" ? current.statement : undefined,
        options: "options" in current ? current.options.map((o) => o.text) : undefined,
        userResponseText: formatUserResponse(),
        correctAnswerText: correctAnswerText(current),
        verdict,
        explanation: current.explanation,
        breakdown: current.type === "IMPACT_CALCULATOR_CHOICE" ? current.breakdown : undefined,
      };

      try {
        const res = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode,
            profileId: profile,
            diagnostic,
            userName,
            xp,
            scores,
            lessonContext,
          }),
        });
        const data = (await res.json()) as AiResponsePayload;
        if (mode === "lesson_hint") setAiHint(data.reply);
        else setAiExplain(data.reply);
      } catch {
        if (mode === "lesson_hint") setAiHint("💡 Compare o impacto no seu orçamento de longo prazo antes de confirmar!");
        else setAiExplain("🤖 Revise a explicação acima: o segredo é colocar os juros compostos para trabalhar a seu favor.");
      } finally {
        setAiLoading(null);
      }
    },
    [current, found, aiLoading, response, lessonId, verdict, profile, userName, xp, scores, diagnostic],
  );

  // Enter = verificar / continuar (sem sequestrar modais ou botões focados)
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || outcome || gameOver || confirmExit) return;
      const active = document.activeElement as HTMLElement | null;
      if (active && ["BUTTON", "A", "INPUT", "TEXTAREA", "SELECT"].includes(active.tagName)) {
        // Permite o comportamento nativo do botão/link focado (ex.: Pedir Dica da IA, Explicar com IA, Sair)
        return;
      }
      e.preventDefault();
      if (verdict) next();
      else check();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [verdict, next, check, outcome, gameOver, confirmExit]);

  if (!found || !allowed) return null;
  const { phase, lesson } = found;

  // ── Sem vidas antes de começar / durante ──
  if ((hearts <= 0 && !verdict && !outcome) || gameOver) {
    return (
      <NoHearts
        coins={coins}
        onRefill={() => {
          if (refillHearts()) {
            setGameOver(false);
            if (verdict) next();
          }
        }}
      />
    );
  }

  if (outcome) {
    return (
      <LessonComplete
        outcome={outcome}
        accuracy={Math.round((total / (total + mistakes)) * 100)}
        seconds={Math.round((Date.now() - startedAt.current) / 1000)}
        color={phase.color}
        phaseTitle={phase.title}
        boss={lesson.kind === "boss"}
        profileId={profile}
      />
    );
  }

  const progress = (correctCount / total) * 100;
  const label = EXERCISE_LABEL[current.type];

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background">
      {/* ── Topo: fechar · progresso · vidas ── */}
      <header className="mx-auto flex w-full max-w-3xl items-center gap-4 px-4 pb-2 pt-5 sm:px-6" style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 20px)" }}>
        <button onClick={() => setConfirmExit(true)} className="focus-ring rounded-lg p-1 text-muted hover:text-fg" aria-label="Sair da lição">
          <X className="h-7 w-7" strokeWidth={2.5} />
        </button>
        <ProgressBar value={progress} color="#10B981" height={18} label="Progresso da lição" />
        <motion.div
          key={hearts}
          initial={{ scale: 1.5 }}
          animate={{ scale: 1 }}
          className="flex items-center gap-1.5 font-extrabold tabular-nums text-rose-500"
          aria-label={`${hearts} vidas`}
        >
          <Heart className="h-7 w-7 fill-rose-500" />
          {hearts}
        </motion.div>
      </header>

      {/* ── Exercício ── */}
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-48 pt-6 sm:px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${current.id}-${pos}`}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.22 }}
          >
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider"
                style={{ background: `${label.color}1f`, color: label.color }}
              >
                {label.label}
              </span>
              {requeued.has(current.id) && pos >= total && (
                <span className="rounded-full bg-rose-500/15 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-rose-400">
                  Erro anterior — tente de novo
                </span>
              )}
              <span className="ml-auto text-xs font-bold text-muted">
                {lesson.kind === "boss" ? "🏆 " : ""}
                {lesson.title}
              </span>
            </div>
            <motion.div animate={shake}>
              <ExerciseView exercise={current} response={response} onChange={(r) => !verdict && setResponse(r)} verdict={verdict} />
            </motion.div>

            {/* ── Ajuda Socrática com IA durante o exercício ── */}
            {!verdict && (
              <div className="mt-5">
                {!aiHint ? (
                  <button
                    type="button"
                    disabled={aiLoading === "hint"}
                    onClick={() => void askLessonAi("lesson_hint")}
                    className="focus-ring inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-pink-500/40 bg-pink-500/10 px-3.5 py-2 text-xs font-extrabold uppercase tracking-wide text-pink-600 transition-colors hover:bg-pink-500/20 disabled:opacity-50 dark:text-pink-400"
                  >
                    {aiLoading === "hint" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Lightbulb className="h-4 w-4" />
                    )}
                    <span>{aiLoading === "hint" ? "FinBot pensando..." : "Pedir Dica da IA"}</span>
                  </button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border-2 border-pink-500/40 bg-pink-500/10 p-4"
                  >
                    <FormattedAiText text={aiHint} />
                  </motion.div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ── Barra inferior de feedback ── */}
      <footer
        className={cn(
          "fixed inset-x-0 bottom-0 z-20 border-t-2 transition-colors",
          verdict === "correct" && "border-transparent bg-emerald-500/15 dark:bg-[#0d2a22]",
          verdict === "wrong" && "border-transparent bg-rose-500/15 dark:bg-[#2c1220]",
          !verdict && "border-line bg-background",
        )}
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-end sm:px-6">
          <AnimatePresence mode="wait">
            {verdict ? (
              <motion.div
                key="fb"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 360, damping: 28 }}
                className="flex max-h-[42vh] flex-1 gap-3 overflow-y-auto"
                role="status"
              >
                <span className={cn("hidden h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white sm:flex", verdict === "correct" ? "text-emerald-500" : "text-rose-500")}>
                  {verdict === "correct" ? <CheckCircle2 className="h-10 w-10" /> : <XCircle className="h-10 w-10" />}
                </span>
                <div className="min-w-0">
                  <p className={cn("text-xl font-extrabold", verdict === "correct" ? "text-emerald-500" : "text-rose-500")}>
                    {verdict === "correct" ? praise : "Resposta correta:"}
                  </p>
                  {verdict === "wrong" && <p className="mt-0.5 text-sm font-extrabold text-rose-600 dark:text-rose-400">{correctAnswerText(current)}</p>}
                  {current.type === "IMPACT_CALCULATOR_CHOICE" && (
                    <ul className="mt-2 space-y-0.5 text-sm font-semibold tabular-nums">
                      {current.breakdown.map((b) => (
                        <li key={b} className="flex gap-2">
                          <span className="text-emerald-500">→</span>
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-2 text-sm leading-relaxed text-fg/85">{current.explanation}</p>

                  {/* ── Botão Estilo Duolingo Max: Explicar minha resposta com IA ── */}
                  <div className="mt-3">
                    {!aiExplain ? (
                      <button
                        type="button"
                        disabled={aiLoading === "explain"}
                        onClick={() => void askLessonAi("lesson_explain")}
                        className="focus-ring inline-flex items-center gap-1.5 rounded-xl border-2 border-violet-500/50 bg-violet-500/15 px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide text-violet-700 transition-colors hover:bg-violet-500/25 disabled:opacity-50 dark:text-violet-300"
                      >
                        {aiLoading === "explain" ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Bot className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {aiLoading === "explain"
                            ? "Personalizando explicação..."
                            : `Explicar com IA (${experience.name})`}
                        </span>
                        <Sparkles className="h-3 w-3" />
                      </button>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-2 rounded-xl border border-violet-500/40 bg-background/80 p-3 text-fg"
                      >
                        <FormattedAiText text={aiExplain} />
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div key="hint" className="hidden flex-1 text-xs font-semibold text-muted sm:block" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                Dica: use as teclas 1–5 para escolher e Enter para verificar.
              </motion.div>
            )}
          </AnimatePresence>
          <Button
            size="lg"
            variant={verdict === "wrong" ? "danger" : "primary"}
            className="w-full shrink-0 sm:w-44"
            disabled={!verdict && !ready}
            onClick={verdict ? next : check}
          >
            {verdict ? "Continuar" : "Verificar"}
          </Button>
        </div>
      </footer>

      <Dialog open={confirmExit} onOpenChange={setConfirmExit}>
        <DialogContent title="Espera, não vá embora! 😢" description="Se sair agora, você perde o progresso desta lição.">
          <div className="flex flex-col gap-3">
            <Button size="lg" onClick={() => setConfirmExit(false)}>
              Continuar aprendendo
            </Button>
            <Button size="lg" variant="ghost" className="text-rose-400" onClick={() => router.push("/trilha")}>
              Sair da lição
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ── Tela: lição concluída ────────────────────────────────────
function LessonComplete({
  outcome,
  accuracy,
  seconds,
  color,
  phaseTitle,
  boss,
  profileId,
}: {
  outcome: LessonOutcome;
  accuracy: number;
  seconds: number;
  color: string;
  phaseTitle: string;
  boss: boolean;
  profileId: keyof typeof PROFILES;
}) {
  const mm = Math.floor(seconds / 60);
  const ss = String(seconds % 60).padStart(2, "0");
  const stats = [
    { label: "XP Total", value: `+${outcome.xpEarned}`, icon: Zap, color: "#F59E0B" },
    { label: "Precisão", value: `${accuracy}%`, icon: Target, color: "#10B981" },
    { label: "Tempo", value: `${mm}:${ss}`, icon: Timer, color: "#0EA5E9" },
    { label: "FinCoins", value: `+${outcome.coinsEarned}`, icon: Gem, color: "#0EA5E9" },
  ];
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-8 bg-background px-4 py-10 text-center">
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 14 }}
        className="flex h-32 w-32 items-center justify-center rounded-full text-6xl"
        style={{ background: `${color}22`, boxShadow: `0 0 0 10px ${color}12` }}
      >
        {outcome.phaseCompleted ? "🏆" : boss ? "⚔️" : "🎉"}
      </motion.div>
      <div>
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="text-3xl font-extrabold sm:text-4xl" style={{ color }}>
          {outcome.phaseCompleted ? "Fase concluída!" : boss ? "Chefão derrotado!" : "Lição concluída!"}
        </motion.h1>
        <p className="mt-2 text-muted">
          {outcome.phaseCompleted
            ? `Você dominou “${phaseTitle}”. Seu perfil financeiro está evoluindo!`
            : outcome.flawless
              ? "Sem perder nenhuma vida. Que mão de ferro! (+10 XP bônus)"
              : "Cada erro é um juro composto de aprendizado."}
        </p>
      </div>
      <div className="grid w-full max-w-md grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + i * 0.08 }}
              className="overflow-hidden rounded-2xl border-2"
              style={{ borderColor: s.color }}
            >
              <p className="py-1 text-[10px] font-extrabold uppercase tracking-wider text-white" style={{ background: s.color }}>
                {s.label}
              </p>
              <p className="flex items-center justify-center gap-1 py-3 text-lg font-extrabold tabular-nums">
                <Icon className="h-4 w-4" style={{ color: s.color }} />
                {s.value}
              </p>
            </motion.div>
          );
        })}
      </div>
      {!outcome.firstTime && <p className="text-xs font-semibold text-muted">Lição de revisão: XP reduzido.</p>}
      <Link
        href="/trilha"
        className="focus-ring flex h-[52px] w-full max-w-md items-center justify-center rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 text-[15px] font-extrabold uppercase tracking-wide text-white hover:brightness-110 active:translate-y-1 active:border-b-0"
      >
        Continuar
      </Link>
    </div>
  );
}

// ── Tela: sem vidas ──────────────────────────────────────────
function NoHearts({ coins, onRefill }: { coins: number; onRefill: () => void }) {
  const can = coins >= REFILL_COST;
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-6 bg-background px-4 text-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: [0, 1.2, 1] }} className="text-rose-500">
        <HeartCrack className="h-24 w-24" />
      </motion.div>
      <div>
        <h1 className="text-3xl font-extrabold">Você ficou sem vidas!</h1>
        <p className="mt-2 max-w-sm text-muted">
          As vidas recarregam todo dia. Ou use FinCoins para recarregar agora — tipo uma reserva de emergência. 😉
        </p>
      </div>
      <div className="flex w-full max-w-sm flex-col gap-3">
        <Button size="lg" variant="sky" disabled={!can} onClick={onRefill}>
          <Heart className="h-5 w-5 fill-white" /> Recarregar {MAX_HEARTS} vidas · {REFILL_COST} 💎
        </Button>
        {!can && <p className="text-xs font-semibold text-rose-400">FinCoins insuficientes ({coins}/{REFILL_COST}).</p>}
        <Link href="/trilha" className="focus-ring flex h-11 items-center justify-center gap-2 rounded-2xl text-sm font-extrabold uppercase text-muted hover:text-fg">
          <Flag className="h-4 w-4" /> Voltar para a trilha
        </Link>
      </div>
    </div>
  );
}
