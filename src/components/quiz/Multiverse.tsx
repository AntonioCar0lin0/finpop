"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ARCHETYPES, AXES, CHARACTERS, type Media } from "@/data/archetypes-v2";
import { characterTheme } from "@/lib/character-theme";
import { AGE_RANGES, EMPTY_PREFERENCES, MOTIVATION_QUESTIONS, type Diagnostic, type Preferences } from "@/lib/diagnostic-v2";
import { cn } from "@/lib/utils";

const MEDIA: [Media, string][] = [
  ["series", "Séries"],
  ["films", "Filmes"],
  ["anime", "Animes"],
  ["animation", "Animações"],
  ["books", "Livros"],
  ["br", "Brasil"],
  ["internet", "Memes"],
  ["people", "Figuras públicas"],
];

export const AXES_LABELS = ["Impulso", "Caos no Pix", "Apetite a risco", "Aversão a gastar", "Estratégia"];

export function MultiverseQuestions({
  onFinish,
  onBack,
}: {
  onFinish: (choices: number[], preferences: Preferences) => void;
  onBack: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [choices, setChoices] = useState<number[]>([]);
  const [preferences, setPreferences] = useState<Preferences>(EMPTY_PREFERENCES);
  const [query, setQuery] = useState("");
  const q = MOTIVATION_QUESTIONS[idx];
  const totalSteps = MOTIVATION_QUESTIONS.length + 1;

  const chooseMotivation = (optionIdx: number) => {
    setChoices((old) => {
      const next = [...old];
      next[idx] = optionIdx;
      return next;
    });
    setIdx((cur) => cur + 1);
  };

  // Atalhos de teclado 1–5 durante as perguntas de motivação (consistente com o Quiz)
  useEffect(() => {
    if (!q) return;
    const h = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= q.options.length) chooseMotivation(n - 1);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [q, idx]);

  const range = preferences.ageRange.match(/\d+/g)?.map(Number);
  const universes = [
    ...new Set(
      CHARACTERS.filter((c) => !preferences.media.length || preferences.media.includes(c.media))
        .filter((c) => c.universe.toLowerCase().includes(query.toLowerCase()))
        .sort((a, b) => {
          const rank = (c: typeof a) =>
            range?.length && range[0] <= c.age[1] && (range[1] ?? 120) >= c.age[0] ? 1 : 0;
          return rank(b) - rank(a);
        })
        .map((c) => c.universe),
    ),
  ];

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-1 flex-col py-6"
    >
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => (idx === 0 ? onBack() : setIdx(idx - 1))}
          className="focus-ring rounded-lg p-1 text-muted hover:text-fg"
          aria-label="Voltar"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
        <ProgressBar
          value={((idx + 1) / totalSteps) * 100}
          color="#EC4899"
          height={16}
          label="Progresso da etapa de motivações e cultura"
        />
        <span className="shrink-0 text-sm font-extrabold tabular-nums text-muted">
          {Math.min(idx + 1, totalSteps)}/{totalSteps}
        </span>
      </div>

      {q ? (
        <motion.div
          key={`mot-${idx}`}
          initial={{ opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 30 }}
          className="flex flex-1 flex-col py-8"
        >
          <p className="eyebrow text-pink-600 dark:text-pink-400">
            Motivações · {idx + 1}/{MOTIVATION_QUESTIONS.length}
          </p>
          <h2 className="mt-2 text-2xl font-extrabold leading-snug sm:text-3xl">{q.question}</h2>
          <p className="mt-2 text-sm font-semibold text-muted">Use o clique ou as teclas 1–5.</p>

          <div className="mt-6 flex flex-col gap-3 pb-10">
            {q.options.map((o, i) => {
              const on = choices[idx] === i;
              return (
                <motion.button
                  key={i}
                  type="button"
                  whileTap={{ scale: 0.98, y: 2 }}
                  onClick={() => chooseMotivation(i)}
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
      ) : (
        <motion.div
          key="culture-step"
          initial={{ opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-1 flex-col gap-5 py-8"
        >
          <div>
            <p className="eyebrow text-violet-500 dark:text-violet-400">Seu universo cultural (opcional)</p>
            <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Quais histórias fazem parte da sua vida?</h2>
            <p className="mt-1 text-sm text-muted">
              Isso ajuda a escolher um personagem que realmente conversa com suas referências.
            </p>
          </div>

          <label className="flex flex-wrap items-center gap-3 text-sm font-extrabold">
            <span>Faixa etária</span>
            <select
              className="focus-ring rounded-xl border-2 border-line bg-surface px-3 py-2 text-sm font-bold text-fg"
              value={preferences.ageRange}
              onChange={(e) => setPreferences((p) => ({ ...p, ageRange: e.target.value }))}
            >
              {AGE_RANGES.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>

          <div>
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-muted">Mídias favoritas</p>
            <div className="flex flex-wrap gap-2">
              {MEDIA.map(([id, label]) => {
                const active = preferences.media.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    className={cn(
                      "focus-ring rounded-xl border-2 border-b-4 px-3 py-2 text-xs font-extrabold uppercase tracking-wide transition-colors",
                      active
                        ? "border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-300"
                        : "border-line bg-surface text-muted hover:bg-surface-2 hover:text-fg",
                    )}
                    onClick={() =>
                      setPreferences((p) => ({
                        ...p,
                        media: p.media.includes(id) ? p.media.filter((x) => x !== id) : [...p.media, id],
                      }))
                    }
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block text-xs font-extrabold uppercase tracking-wider text-muted">
            Buscar universos
            <div className="relative mt-1.5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                className="focus-ring w-full rounded-xl border-2 border-line bg-surface py-2.5 pl-10 pr-3 text-sm font-bold text-fg placeholder:font-semibold placeholder:text-subtle"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Harry Potter, Friends, One Piece, Marvel..."
              />
            </div>
          </label>

          <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto rounded-2xl border-2 border-line bg-surface/50 p-3">
            {universes.map((u) => {
              const active = preferences.universes.includes(u);
              return (
                <button
                  key={u}
                  type="button"
                  aria-pressed={active}
                  className={cn(
                    "focus-ring rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-colors",
                    active
                      ? "border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-300"
                      : "border-line bg-surface text-fg hover:bg-surface-2",
                  )}
                  onClick={() =>
                    setPreferences((p) => ({
                      ...p,
                      universes: p.universes.includes(u)
                        ? p.universes.filter((x) => x !== u)
                        : [...p.universes, u],
                    }))
                  }
                >
                  {u}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 pt-2">
            <p className="text-xs font-semibold text-muted">
              {preferences.universes.length > 0
                ? `${preferences.universes.length} universo(s) selecionado(s).`
                : "Nenhum universo selecionado — sem problemas, essa etapa é opcional!"}
            </p>
            <Button size="lg" variant="violet" type="button" onClick={() => onFinish(choices, preferences)}>
              Descobrir meu multiverso
            </Button>
          </div>
        </motion.div>
      )}
    </motion.section>
  );
}

export function MultiverseResult({ diagnostic }: { diagnostic: Diagnostic }) {
  const top = diagnostic.matches[0];
  const primary = CHARACTERS.find((c) => c.id === top?.id);
  const primaryTheme = primary ? characterTheme(primary) : null;

  return (
    <section className="card w-full space-y-5 p-5 text-left">
      <p className="eyebrow">Seu multiverso financeiro</p>
      {primary && primaryTheme && (
        <div
          className="relative overflow-hidden rounded-2xl p-5 text-white shadow-xl sm:p-6"
          style={{ background: `linear-gradient(145deg, ${primaryTheme.color}, ${primaryTheme.secondary})` }}
        >
          <div className="flex items-center gap-4">
            <CharacterMark character={primary} size={64} />
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-white/80">
                {ARCHETYPES.find((a) => a[0] === primary.archetype)?.[1]}
              </p>
              <h2 className="truncate text-2xl font-extrabold sm:text-3xl">{primary.name}</h2>
              <p className="text-xs font-bold text-white/90 sm:text-sm">
                {primary.universe} · {top.compatibility}% de compatibilidade
              </p>
            </div>
          </div>
          <p className="mt-4 text-lg font-extrabold italic leading-snug">“{primary.tagline}”</p>
          <p className="mt-2 text-sm text-white/90">{primary.behavior}</p>
        </div>
      )}

      <div className="space-y-3">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-muted">Suas personalidades</h3>
        {diagnostic.archetypes.map((a) => {
          const info = ARCHETYPES.find((x) => x[0] === a.id);
          const c = CHARACTERS.find((x) => x.id === a.representativeId);
          return (
            <div key={a.id}>
              <div className="mb-1 flex justify-between gap-2 text-sm font-bold">
                <span>
                  {info?.[1]}
                  {c ? <span className="text-muted"> · {c.name}</span> : ""}
                </span>
                <span className="tabular-nums">{a.share}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${a.share}%`, background: primaryTheme?.color ?? "#8B5CF6" }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-2.5">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-muted">Seus cinco eixos</h3>
        {AXES.map((a, i) => (
          <div key={a} className="flex items-center gap-3 text-sm">
            <span className="w-32 shrink-0 font-bold text-muted">{AXES_LABELS[i]}</span>
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2">
              <div className="h-full rounded-full bg-emerald-500" style={{ width: `${diagnostic.scores[a]}%` }} />
            </div>
            <span className="w-14 text-right text-xs font-extrabold tabular-nums">{diagnostic.scores[a]}/100</span>
          </div>
        ))}
      </div>

      {diagnostic.matches.length > 1 && (
        <div className="space-y-2">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-muted">Top matches</h3>
          <div className="divide-y divide-line rounded-xl border border-line">
            {diagnostic.matches.slice(0, 5).map((m) => {
              const c = CHARACTERS.find((x) => x.id === m.id);
              return (
                <div key={m.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                  <span className="truncate font-bold">
                    {c?.name} <span className="font-semibold text-muted">· {c?.universe}</span>
                  </span>
                  <b className="shrink-0 tabular-nums text-violet-600 dark:text-violet-400">{m.compatibility}%</b>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <p className="text-[11px] leading-relaxed text-muted">
        Resultado lúdico, não avaliação psicológica. As porcentagens de personalidade são afinidades relativas entre os
        quatro arquétipos exibidos. Figuras públicas representam apenas suas atividades públicas.
      </p>
    </section>
  );
}

export function CharacterPicker({
  onSelect,
  compact = false,
  activeId,
}: {
  onSelect: (id: string) => void;
  compact?: boolean;
  activeId?: string;
}) {
  const [query, setQuery] = useState("");
  const [archetype, setArchetype] = useState("");
  const results = CHARACTERS.filter(
    (c) =>
      (!archetype || c.archetype === archetype) &&
      [c.name, c.universe].some((s) => s.toLowerCase().includes(query.toLowerCase())),
  );

  return (
    <div className="w-full space-y-2.5 sm:col-span-2">
      {!compact && (
        <p className="text-xs font-semibold text-muted">
          {CHARACTERS.length} personagens · 15 arquétipos. Escolher um personagem ativa o modo simulação.
        </p>
      )}
      <div className={cn("grid gap-2", !compact && "sm:grid-cols-2")}>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            aria-label="Buscar personagem"
            placeholder="Buscar personagem ou universo..."
            className="focus-ring w-full rounded-xl border-2 border-line bg-surface py-2 pl-9 pr-3 text-sm font-semibold text-fg placeholder:text-subtle"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          aria-label="Filtrar por arquétipo"
          className="focus-ring w-full rounded-xl border-2 border-line bg-surface px-3 py-2 text-sm font-semibold text-fg"
          value={archetype}
          onChange={(e) => setArchetype(e.target.value)}
        >
          <option value="">Todos os 15 arquétipos</option>
          {ARCHETYPES.map((a) => (
            <option key={a[0]} value={a[0]}>
              {a[1]}
            </option>
          ))}
        </select>
      </div>
      <div className={cn("grid gap-2 overflow-y-auto pr-1", compact ? "max-h-60 grid-cols-1" : "max-h-96 sm:grid-cols-2")}>
        {results.map((c) => {
          const isCurrent = c.id === activeId;
          const theme = characterTheme(c);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelect(c.id)}
              aria-pressed={isCurrent}
              className={cn(
                "focus-ring card flex items-center gap-3 border-b-4 p-2.5 text-left transition-colors hover:bg-surface-2",
                isCurrent && "bg-violet-500/10",
              )}
              style={isCurrent ? { borderColor: theme.color } : undefined}
            >
              <CharacterMark character={c} size={compact ? 36 : 40} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-extrabold">{c.name}</span>
                <span className="block truncate text-xs font-bold" style={{ color: theme.color }}>
                  {ARCHETYPES.find((a) => a[0] === c.archetype)?.[1]}
                </span>
                <span className="block truncate text-[11px] font-semibold text-muted">{c.universe}</span>
              </span>
            </button>
          );
        })}
      </div>
      {!results.length && <p className="text-xs font-semibold text-muted">Nenhum personagem encontrado.</p>}
    </div>
  );
}

export function CharacterMark({
  character,
  size = 64,
}: {
  character: (typeof CHARACTERS)[number];
  size?: number;
}) {
  const t = characterTheme(character);
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-2xl font-extrabold text-white"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.32,
        background: `linear-gradient(${t.pattern * 45 + 100}deg, ${t.color}, ${t.secondary})`,
        boxShadow: `0 3px 0 ${t.secondary}`,
      }}
    >
      {t.initials}
    </span>
  );
}
