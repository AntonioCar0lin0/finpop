"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Calculator, Check, X } from "lucide-react";
import { useEffect, useMemo } from "react";
import type { ChoiceOption, Exercise, ExerciseResponse } from "@/lib/types";
import { cn, seededShuffle } from "@/lib/utils";

export type Verdict = "correct" | "wrong" | null;

interface Props {
  exercise: Exercise;
  response: ExerciseResponse;
  onChange: (r: ExerciseResponse) => void;
  verdict: Verdict;
}

/** Renderiza qualquer um dos 4 tipos de exercício */
export function ExerciseView({ exercise: ex, response, onChange, verdict }: Props) {
  const locked = verdict !== null;

  return (
    <div className="flex flex-col gap-5">
      {ex.context && (
        <div className="card flex gap-3 border-b-4 p-4">
          {ex.emoji && <span className="text-3xl leading-none">{ex.emoji}</span>}
          <p className="text-[15px] font-semibold leading-relaxed">{ex.context}</p>
        </div>
      )}

      <h2 className="text-xl font-extrabold leading-snug sm:text-2xl">
        {!ex.context && ex.emoji && <span className="mr-2">{ex.emoji}</span>}
        {ex.prompt}
      </h2>

      {ex.type === "MYTH_OR_TRUTH" && (
        <MythOrTruth statement={ex.statement} value={response as boolean | null} onChange={onChange} locked={locked} truth={ex.isTruth} verdict={verdict} />
      )}

      {ex.type === "IMPACT_CALCULATOR_CHOICE" && (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {ex.givens.map((g) => (
              <div key={g.label} className="rounded-xl border-2 border-dashed border-emerald-500/40 bg-emerald-500/5 px-3 py-2">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted">{g.label}</p>
                <p className="text-base font-extrabold tabular-nums text-emerald-500">{g.value}</p>
              </div>
            ))}
          </div>
          <ChoiceList
            options={ex.options}
            value={response as string | null}
            onChange={onChange}
            locked={locked}
            correctIds={[ex.correctId]}
            verdict={verdict}
            icon={<Calculator className="h-4 w-4" />}
          />
        </>
      )}

      {ex.type === "MULTIPLE_CHOICE_DILEMMA" && (
        <ChoiceList
          shuffleSeed={ex.id}
          options={ex.options}
          value={response as string | null}
          onChange={onChange}
          locked={locked}
          correctIds={[ex.correctId]}
          verdict={verdict}
        />
      )}

      {ex.type === "BOSS_SCENARIO" && ex.variant === "single" && (
        <ChoiceList
          shuffleSeed={ex.id}
          options={ex.options}
          value={response as string | null}
          onChange={onChange}
          locked={locked}
          correctIds={ex.correctIds}
          verdict={verdict}
        />
      )}

      {ex.type === "BOSS_SCENARIO" && ex.variant === "multi" && (
        <MultiSelect
          options={ex.options}
          value={(response as string[] | null) ?? []}
          onChange={onChange}
          locked={locked}
          correctIds={ex.correctIds}
          verdict={verdict}
        />
      )}

      {ex.type === "BOSS_SCENARIO" && ex.variant === "order" && (
        <OrderBuilder
          id={ex.id}
          pyramid={!!ex.pyramid}
          options={ex.options}
          value={(response as string[] | null) ?? []}
          onChange={onChange}
          locked={locked}
          correctIds={ex.correctIds}
          verdict={verdict}
        />
      )}
    </div>
  );
}

// ── Escolha única ────────────────────────────────────────────
function ChoiceList({
  options: raw,
  value,
  onChange,
  locked,
  correctIds,
  verdict,
  icon,
  shuffleSeed,
}: {
  shuffleSeed?: string;
  options: ChoiceOption[];
  value: string | null;
  onChange: (v: string) => void;
  locked: boolean;
  correctIds: string[];
  verdict: Verdict;
  icon?: React.ReactNode;
}) {
  const options = useMemo(() => (shuffleSeed ? seededShuffle(raw, shuffleSeed) : raw), [raw, shuffleSeed]);
  // Atalhos de teclado 1–5
  useEffect(() => {
    if (locked) return;
    const h = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= options.length) onChange(options[n - 1].id);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [locked, options, onChange]);

  return (
    <div className="flex flex-col gap-3" role="radiogroup">
      {options.map((o, i) => {
        const selected = value === o.id;
        const isCorrect = correctIds.includes(o.id);
        const state =
          verdict && isCorrect && (selected || verdict === "wrong")
            ? "correct"
            : verdict === "wrong" && selected
              ? "wrong"
              : selected
                ? "selected"
                : "idle";
        return (
          <OptionCard key={o.id} index={i} state={state} onClick={() => !locked && onChange(o.id)} disabled={locked} role="radio" checked={selected}>
            {icon && <span className="hidden text-muted sm:inline">{icon}</span>}
            {o.text}
          </OptionCard>
        );
      })}
    </div>
  );
}

// ── Seleção múltipla ─────────────────────────────────────────
function MultiSelect({
  options,
  value,
  onChange,
  locked,
  correctIds,
  verdict,
}: {
  options: ChoiceOption[];
  value: string[];
  onChange: (v: string[]) => void;
  locked: boolean;
  correctIds: string[];
  verdict: Verdict;
}) {
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-extrabold uppercase tracking-wider text-muted">
        Selecionadas: <span className="text-amber-500">{value.length}</span> / {correctIds.length}
      </p>
      {options.map((o, i) => {
        const selected = value.includes(o.id);
        const isCorrect = correctIds.includes(o.id);
        const state = verdict
          ? isCorrect
            ? "correct"
            : selected
              ? "wrong"
              : "idle"
          : selected
            ? "selected"
            : "idle";
        return (
          <OptionCard key={o.id} index={i} state={state} onClick={() => !locked && toggle(o.id)} disabled={locked} role="checkbox" checked={selected} checkbox>
            {o.text}
          </OptionCard>
        );
      })}
    </div>
  );
}

// ── Ordenação (pirâmide) ─────────────────────────────────────
function OrderBuilder({
  id,
  pyramid,
  options,
  value,
  onChange,
  locked,
  correctIds,
  verdict,
}: {
  id: string;
  pyramid: boolean;
  options: ChoiceOption[];
  value: string[];
  onChange: (v: string[]) => void;
  locked: boolean;
  correctIds: string[];
  verdict: Verdict;
}) {
  const bank = useMemo(() => seededShuffle(options, id), [options, id]);
  const byId = (x: string) => options.find((o) => o.id === x)!;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 rounded-2xl border-2 border-dashed border-line p-3">
        {pyramid && <p className="px-1 text-[11px] font-extrabold uppercase tracking-wider text-muted">▲ Topo</p>}
        {Array.from({ length: options.length }).map((_, slot) => {
          // pirâmide: exibe de cima (topo) para baixo (base); lista: etapa 1 → n
          const rev = pyramid ? options.length - 1 - slot : slot;
          const itemId = value[rev];
          const ok = verdict && itemId === correctIds[rev];
          // Pirâmide: base larga (100%) → topo estreito (62%)
          const width = pyramid ? 100 - (rev / Math.max(1, options.length - 1)) * 38 : 100;
          return (
            <div key={slot} className="mx-auto w-full" style={{ maxWidth: `${width}%` }}>
              <AnimatePresence mode="popLayout">
                {itemId ? (
                  <motion.button
                    layout
                    key={itemId}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={() => !locked && onChange(value.filter((v) => v !== itemId))}
                    disabled={locked}
                    className={cn(
                      "focus-ring flex w-full items-center gap-2 rounded-xl border-2 border-b-4 px-3 py-2 text-left text-sm font-bold",
                      verdict ? (ok ? "border-emerald-500 bg-emerald-500/10" : "border-rose-500 bg-rose-500/10") : "border-amber-500/60 bg-amber-500/10",
                    )}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-amber-500 text-xs font-extrabold text-white">
                      {rev + 1}
                    </span>
                    {byId(itemId).text}
                  </motion.button>
                ) : (
                  <div className="flex h-11 items-center gap-2 rounded-xl border-2 border-dashed border-line px-3 text-xs font-bold text-subtle">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-surface-2">{rev + 1}</span>
                    {!pyramid ? `Etapa ${rev + 1}` : rev === 0 ? "Base da pirâmide" : rev === options.length - 1 ? "Topo" : "Degrau"}
                  </div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
        {pyramid && <p className="px-1 text-[11px] font-extrabold uppercase tracking-wider text-muted">▼ Base</p>}
      </div>

      <div className="flex flex-wrap gap-2">
        {bank.map((o) => {
          const used = value.includes(o.id);
          return (
            <motion.button
              key={o.id}
              layout
              whileTap={{ scale: 0.95 }}
              disabled={used || locked}
              onClick={() => onChange([...value, o.id])}
              className={cn(
                "focus-ring rounded-xl border-2 border-b-4 border-line bg-surface px-3 py-2 text-left text-sm font-bold transition-opacity",
                used ? "pointer-events-none opacity-25" : "hover:bg-surface-2",
              )}
            >
              {o.text}
            </motion.button>
          );
        })}
      </div>
      {!locked && value.length === 0 && (
        <p className="text-xs font-semibold text-muted">
          {pyramid
            ? "Toque nos cartões começando pela BASE. Toque num degrau para removê-lo."
            : "Toque nos cartões na ordem do ciclo. Toque numa etapa para removê-la."}
        </p>
      )}
    </div>
  );
}

// ── Mito ou Verdade ──────────────────────────────────────────
function MythOrTruth({
  statement,
  value,
  onChange,
  locked,
  truth,
  verdict,
}: {
  statement: string;
  value: boolean | null;
  onChange: (v: boolean) => void;
  locked: boolean;
  truth: boolean;
  verdict: Verdict;
}) {
  useEffect(() => {
    if (locked) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "1") onChange(false);
      if (e.key === "2") onChange(true);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [locked, onChange]);

  const choices = [
    { v: false, label: "Mito", emoji: "🙅", color: "#F43F5E" },
    { v: true, label: "Verdade", emoji: "✅", color: "#10B981" },
  ];
  return (
    <div className="flex flex-col gap-5">
      <blockquote className="relative rounded-2xl border-2 border-sky-500/40 bg-sky-500/5 p-5 text-lg font-bold leading-snug">
        <span className="absolute -top-4 left-4 text-4xl text-sky-500">“</span>
        {statement}
      </blockquote>
      <div className="grid grid-cols-2 gap-3">
        {choices.map((c, i) => {
          const selected = value === c.v;
          const showCorrect = verdict && c.v === truth;
          const showWrong = verdict === "wrong" && selected;
          return (
            <motion.button
              key={c.label}
              whileTap={{ scale: 0.96 }}
              disabled={locked}
              onClick={() => onChange(c.v)}
              role="radio"
              aria-checked={selected}
              className={cn(
                "focus-ring flex flex-col items-center gap-2 rounded-2xl border-2 border-b-4 py-6 text-lg font-extrabold uppercase tracking-wide transition-colors",
                showCorrect
                  ? "border-emerald-500 bg-emerald-500/15 text-emerald-500"
                  : showWrong
                    ? "border-rose-500 bg-rose-500/15 text-rose-500"
                    : selected
                      ? "bg-surface-2"
                      : "border-line bg-surface hover:bg-surface-2",
              )}
              style={selected && !verdict ? { borderColor: c.color, color: c.color, background: `${c.color}14` } : undefined}
            >
              <span className="text-4xl">{c.emoji}</span>
              {c.label}
              <span className="hidden rounded-md border border-line px-1.5 text-[10px] text-subtle sm:inline">{i + 1}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

// ── Cartão de opção 3D ───────────────────────────────────────
function OptionCard({
  children,
  index,
  state,
  onClick,
  disabled,
  role,
  checked,
  checkbox,
}: {
  children: React.ReactNode;
  index: number;
  state: "idle" | "selected" | "correct" | "wrong";
  onClick: () => void;
  disabled: boolean;
  role: "radio" | "checkbox";
  checked: boolean;
  checkbox?: boolean;
}) {
  const styles = {
    idle: "border-line bg-surface hover:bg-surface-2",
    selected: "border-violet-500 bg-violet-500/10 text-fg",
    correct: "border-emerald-500 bg-emerald-500/10",
    wrong: "border-rose-500 bg-rose-500/10",
  }[state];
  const badge = {
    idle: "border-line text-muted",
    selected: "border-violet-500 bg-violet-500 text-white",
    correct: "border-emerald-500 bg-emerald-500 text-white",
    wrong: "border-rose-500 bg-rose-500 text-white",
  }[state];
  return (
    <motion.button
      whileTap={disabled ? undefined : { scale: 0.98, y: 2 }}
      onClick={onClick}
      disabled={disabled}
      role={role}
      aria-checked={checked}
      className={cn(
        "focus-ring flex w-full items-center gap-3 rounded-2xl border-2 border-b-4 px-4 py-3.5 text-left text-[15px] font-bold leading-snug transition-colors disabled:cursor-default",
        styles,
      )}
    >
      <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center border-2 text-xs font-extrabold", checkbox ? "rounded-lg" : "rounded-lg", badge)}>
        {state === "correct" ? <Check className="h-4 w-4" strokeWidth={3.5} /> : state === "wrong" ? <X className="h-4 w-4" strokeWidth={3.5} /> : checkbox ? (checked ? <Check className="h-4 w-4" strokeWidth={3.5} /> : "") : index + 1}
      </span>
      <span className="flex flex-1 items-center gap-2">{children}</span>
    </motion.button>
  );
}
