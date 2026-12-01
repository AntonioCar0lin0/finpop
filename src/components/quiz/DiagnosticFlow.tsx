"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowLeft, ArrowRight, GraduationCap, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AXES_LABELS, CharacterPicker, MultiverseQuestions, MultiverseResult } from "./Multiverse";
import { AXES } from "@/data/archetypes-v2";
import { learningPlan } from "@/lib/learning-plan";
import { personalize } from "@/lib/personalization";
import { createDiagnostic, type Diagnostic, type Preferences } from "@/lib/diagnostic-v2";
import { Logo } from "@/components/brand/Logo";
import { PopRadar } from "@/components/profile/PopRadar";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { getPhase } from "@/data/curriculum";
import { PROFILE_LIST, PROFILES } from "@/data/profiles";
import { QUIZ } from "@/data/quiz";
import { celebrate } from "@/lib/confetti";
import { computeScores, hasRiskTendency, pickWinner, scoresToPercent } from "@/lib/placement";
import { PROFILE_IDS, type ProfileId } from "@/lib/types";
import { cn, seededShuffle } from "@/lib/utils";
import { useFinPopStore } from "@/store/useFinPopStore";

type Step = "intro" | "quiz" | "culture" | "analyzing" | "result";

export function DiagnosticFlow() {
  const router = useRouter();
  const storedName = useFinPopStore((s) => s.name);
  const hasOnboarded = useFinPopStore((s) => s.hasOnboarded);
  const setName = useFinPopStore((s) => s.setName);
  const completeQuiz = useFinPopStore((s) => s.completeQuiz);
  const setDemoCharacter = useFinPopStore((s) => s.setDemoCharacter);

  const [step, setStep] = useState<Step>("intro");
  const [name, setLocalName] = useState(storedName);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<(ProfileId | null)[]>(() => QUIZ.map(() => null));
  const [winner, setWinner] = useState<ProfileId | null>(null);
  const [pendingDiagnostic, setPendingDiagnostic] = useState<Diagnostic | null>(null);

  const start = () => {
    setName(name);
    setStep("quiz");
  };

  const busy = useRef(false);
  const choose = (p: ProfileId) => {
    if (busy.current) return; // evita avanço duplo em cliques rápidos
    busy.current = true;
    const next = [...answers];
    next[idx] = p;
    setAnswers(next);
    setTimeout(() => {
      busy.current = false;
      if (idx < QUIZ.length - 1) setIdx(idx + 1);
      else {
        setStep("culture");
      }
    }, 320);
  };

  const finishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (finishTimer.current) clearTimeout(finishTimer.current);
  }, []);

  const finish = (choices: number[], preferences: Preferences) => {
    const final = answers as ProfileId[];
    const diagnostic = createDiagnostic(final, choices, preferences);
    setPendingDiagnostic(diagnostic);
    setStep("analyzing");
    if (finishTimer.current) clearTimeout(finishTimer.current);
    finishTimer.current = setTimeout(() => {
      setWinner(completeQuiz(final, diagnostic));
      setStep("result");
    }, 1800);
  };

  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-background">
      <Backdrop />
      <div className="relative mx-auto flex min-h-[100dvh] max-w-3xl flex-col px-4 sm:px-6" style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}>
        <AnimatePresence mode="wait">
          {step === "intro" && (
            <Intro
              key="intro"
              name={name}
              setName={setLocalName}
              onStart={start}
              canClose={hasOnboarded}
              onDemo={(id) => {
                setName(name);
                setDemoCharacter(id);
                router.push("/trilha");
              }}
            />
          )}
          {step === "quiz" && (
            <Quiz
              key="quiz"
              idx={idx}
              answers={answers}
              onChoose={choose}
              onBack={() => (idx === 0 ? setStep("intro") : setIdx(idx - 1))}
            />
          )}
          {step === "culture" && <MultiverseQuestions key="culture" onFinish={finish} onBack={() => setStep("quiz")} />}
          {step === "analyzing" && (
            <Analyzing key="analyzing" answers={answers as ProfileId[]} diagnostic={pendingDiagnostic} />
          )}
          {step === "result" && winner && <Result key="result" winner={winner} answers={answers as ProfileId[]} />}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Backdrop() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <div className="absolute -left-40 -top-40 h-[480px] w-[480px] rounded-full bg-violet-600/20 blur-[120px]" />
      <div className="absolute -bottom-40 -right-40 h-[420px] w-[420px] rounded-full bg-emerald-500/10 blur-[120px]" />
    </div>
  );
}

// ── Intro ────────────────────────────────────────────────────
function Intro({
  name,
  setName,
  onStart,
  onDemo,
  canClose,
}: {
  name: string;
  setName: (v: string) => void;
  onStart: () => void;
  onDemo: (id: string) => void;
  canClose: boolean;
}) {
  const [showDemo, setShowDemo] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      className="flex flex-1 flex-col py-6"
    >
      <div className="flex items-center justify-between">
        <Logo />
        {canClose && (
          <Link href="/trilha" className="focus-ring rounded-lg p-2 text-muted hover:text-fg" aria-label="Voltar para a trilha">
            <X className="h-6 w-6" />
          </Link>
        )}
      </div>

      <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
        <div className="mb-8 flex -space-x-3">
          {PROFILE_LIST.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: [0, -8, 0], opacity: 1 }}
              transition={{ opacity: { delay: i * 0.08 }, y: { delay: i * 0.15, duration: 2.4, repeat: Infinity, ease: "easeInOut" } }}
            >
              <ProfileAvatar id={p.id} size={64} className="ring-4 ring-background" />
            </motion.div>
          ))}
        </div>
        <p className="eyebrow mb-3 text-violet-400">Diagnóstico Comportamental Pop</p>
        <h1 className="max-w-xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
          Qual personagem pop <span className="bg-gradient-to-r from-violet-400 via-pink-400 to-amber-400 bg-clip-text text-transparent">controla o seu dinheiro?</span>
        </h1>
        <p className="mt-4 max-w-md text-[15px] text-muted">
          Perguntas financeiras e culturais para descobrir seu multiverso e montar uma trilha sob medida —
          sem você perder tempo com o que já sabe.
        </p>

        <form
          className="mt-8 flex w-full max-w-sm flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            onStart();
          }}
        >
          <label htmlFor="name" className="sr-only">
            Como podemos te chamar?
          </label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={24}
            placeholder="Como podemos te chamar? (opcional)"
            className="focus-ring h-12 rounded-2xl border-2 border-line bg-surface px-4 text-center font-bold placeholder:font-semibold placeholder:text-subtle"
          />
          <Button size="lg" variant="violet" type="submit">
            Começar diagnóstico <ArrowRight className="h-5 w-5" />
          </Button>
        </form>

        <button
          onClick={() => setShowDemo((s) => !s)}
          className="focus-ring mt-6 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-extrabold uppercase tracking-wide text-muted hover:text-fg"
          aria-expanded={showDemo}
        >
          <GraduationCap className="h-4 w-4" /> Modo Apresentação: pular e escolher um perfil
        </button>
        <AnimatePresence>
          {showDemo && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-2 grid w-full max-w-xl grid-cols-1 gap-2 overflow-hidden sm:grid-cols-2"
            >
              <CharacterPicker onSelect={onDemo} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ── Quiz ─────────────────────────────────────────────────────
function Quiz({
  idx,
  answers,
  onChoose,
  onBack,
}: {
  idx: number;
  answers: (ProfileId | null)[];
  onChoose: (p: ProfileId) => void;
  onBack: () => void;
}) {
  const q = QUIZ[idx];
  const options = useMemo(() => seededShuffle(q.options, q.id), [q]);
  const selected = answers[idx];

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= options.length) onChoose(options[n - 1].profile);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [options, onChoose]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-1 flex-col py-6">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="focus-ring rounded-lg p-1 text-muted hover:text-fg" aria-label="Voltar">
          <ArrowLeft className="h-6 w-6" />
        </button>
        <ProgressBar value={((idx + (selected ? 1 : 0)) / QUIZ.length) * 100} color="#8B5CF6" height={16} label="Progresso do diagnóstico" />
        <span className="shrink-0 text-sm font-extrabold tabular-nums text-muted">
          {idx + 1}/{QUIZ.length}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={q.id}
          initial={{ opacity: 0, x: 48 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -48 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="flex flex-1 flex-col py-8"
        >
          <span className="mb-4 text-5xl">{q.emoji}</span>
          <h2 className="text-2xl font-extrabold leading-snug sm:text-3xl">{q.question}</h2>
          <p className="mt-2 text-sm font-semibold text-muted">Seja sincero — não existe resposta errada aqui.</p>

          <div className="mt-6 flex flex-col gap-3 pb-10">
            {options.map((o, i) => {
              const on = selected === o.profile;
              return (
                <motion.button
                  key={o.profile}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0, scale: on ? 1.01 : 1 }}
                  transition={{ delay: i * 0.04 }}
                  whileTap={{ scale: 0.98, y: 2 }}
                  onClick={() => onChoose(o.profile)}
                  className={cn(
                    "focus-ring flex w-full items-center gap-3 rounded-2xl border-2 border-b-4 px-4 py-4 text-left text-[15px] font-bold leading-snug transition-colors",
                    on ? "border-violet-500 bg-violet-500/10" : "border-line bg-surface hover:bg-surface-2",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 text-xs font-extrabold",
                      on ? "border-violet-500 bg-violet-500 text-white" : "border-line text-muted",
                    )}
                  >
                    {i + 1}
                  </span>
                  {o.text}
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}

// ── Analisando ───────────────────────────────────────────────
function Analyzing({ answers, diagnostic }: { answers: ProfileId[]; diagnostic: Diagnostic | null }) {
  const pct = scoresToPercent(computeScores(answers));
  const axisColors = ["#EC4899", "#3B82F6", "#F59E0B", "#10B981", "#8B5CF6"];
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      className="flex flex-1 flex-col items-center justify-center gap-8 py-10 text-center"
    >
      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2.4, ease: "linear" }}>
        <Sparkles className="h-14 w-14 text-violet-500 dark:text-violet-400" />
      </motion.div>
      <div>
        <h2 className="text-2xl font-extrabold">Analisando seus padrões...</h2>
        <p className="mt-1 text-sm text-muted">
          Cruzando suas respostas nos 5 eixos com 15 arquétipos e 151 personagens pop
        </p>
      </div>
      <div className="w-full max-w-sm space-y-3">
        {diagnostic
          ? AXES.map((axis, i) => (
              <div key={axis} className="flex items-center gap-3">
                <span className="w-28 text-left text-xs font-extrabold text-muted">{AXES_LABELS[i]}</span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-surface-2">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: axisColors[i] }}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(diagnostic.scores[axis], 5)}%` }}
                    transition={{ delay: 0.15 + i * 0.2, duration: 0.7, ease: "easeOut" }}
                  />
                </div>
                <span className="w-10 text-right text-xs font-extrabold tabular-nums text-muted">
                  {diagnostic.scores[axis]}
                </span>
              </div>
            ))
          : PROFILE_IDS.map((id, i) => (
              <div key={id} className="flex items-center gap-3">
                <ProfileAvatar id={id} size={30} />
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-surface-2">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: PROFILES[id].color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(pct[id], 3)}%` }}
                    transition={{ delay: 0.2 + i * 0.25, duration: 0.8, ease: "easeOut" }}
                  />
                </div>
                <span className="w-10 text-right text-xs font-extrabold tabular-nums text-muted">{pct[id]}%</span>
              </div>
            ))}
      </div>
    </motion.div>
  );
}

// ── Resultado ────────────────────────────────────────────────
function Result({ winner, answers }: { winner: ProfileId; answers: ProfileId[] }) {
  const diagnostic = useFinPopStore((s) => s.diagnostic);
  const p = PROFILES[winner];
  const experience = personalize(winner, diagnostic);
  const scores = computeScores(answers);
  const completed = useFinPopStore((s) => s.completed);
  const plan = diagnostic ? learningPlan(diagnostic, completed, scores) : null;
  const phase = plan?.phases.find((ph) => ph.lessons.some((l) => l.id === plan.active)) ?? getPhase(p.recommendedPhaseId);
  const risk = plan?.risk ?? hasRiskTendency(pickWinner(scores), scores);

  useEffect(() => {
    const t = setTimeout(
      () => celebrate([experience.theme.color, experience.theme.secondary, "#ffffff", "#F59E0B"]),
      350,
    );
    return () => clearTimeout(t);
  }, [experience.theme.color, experience.theme.secondary]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center py-10 text-center">
      {diagnostic && <MultiverseResult diagnostic={diagnostic} />}
      <div className="mt-8 w-full text-left">
        <div className="card p-5">
          <p className="eyebrow mb-2">Sua trilha de aprendizagem</p>
          <div className="mt-4 rounded-xl p-3" style={{ background: `${phase.color}18` }}>
            <p className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: phase.color }}>
              Sua fase inicial recomendada
            </p>
            <p className="mt-1 text-sm font-extrabold">
              {phase.emoji} {phase.code}: {phase.title}
            </p>
          </div>
          {risk && (
            <div className="mt-3 flex gap-2 rounded-xl border-2 border-amber-500/50 bg-amber-500/10 p-3 text-xs font-semibold">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
              Detectamos tendência a risco/apostas no seu diagnóstico. A Blindagem Anti-Golpe (Fase 2.5) foi priorizada para você!
            </div>
          )}
        </div>
      </div>

      <Link
        href="/trilha"
        className="focus-ring mt-8 flex h-[52px] w-full max-w-sm items-center justify-center gap-2 rounded-2xl border-b-4 text-[15px] font-extrabold uppercase tracking-wide text-white hover:brightness-110 active:translate-y-1 active:border-b-0"
        style={{ background: experience.theme.color, borderColor: experience.theme.secondary }}
      >
        Começar minha trilha <ArrowRight className="h-5 w-5" />
      </Link>
      <Link href="/perfil" className="focus-ring mt-3 rounded-lg px-3 py-2 text-xs font-extrabold uppercase tracking-wide text-muted hover:text-fg">
        Ver Perfil Pop completo
      </Link>
    </motion.div>
  );
}
