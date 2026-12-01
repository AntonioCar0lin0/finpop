"use client";
import { CharacterMark } from "@/components/quiz/Multiverse";
import { learningPlan } from "@/lib/learning-plan";
import { personalize } from "@/lib/personalization";
import type { Diagnostic } from "@/lib/diagnostic-v2";


import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Bot, Compass, Loader2, RotateCcw, Send, Sparkles, User } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { Button } from "@/components/ui/button";
import { getPhase } from "@/data/curriculum";
import { PROFILES } from "@/data/profiles";
import {
  PROFILE_COACH_VOICE,
  PROFILE_SUGGESTIONS,
  type AiChatMessage,
  type AiResponsePayload,
} from "@/lib/ai-mentor";
import type { ProfileId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useFinPopStore } from "@/store/useFinPopStore";

/** Renderizador leve de Markdown (negrito, itálico e listas) para as respostas da IA */
export function FormattedAiText({ text, className }: { text: string; className?: string }) {
  const lines = text.split("\n");
  return (
    <div className={cn("space-y-2 text-sm leading-relaxed", className)}>
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        const isBullet = /^[-*•]\s+/.test(trimmed);
        const isNumbered = /^\d+\.\s+/.test(trimmed);
        const content = isBullet ? trimmed.replace(/^[-*•]\s+/, "") : trimmed;
        return (
          <p
            key={i}
            className={cn(
              isBullet && "flex items-start gap-2 pl-1",
              isNumbered && "pl-1 font-medium",
            )}
          >
            {isBullet && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-70" />}
            <span>{renderInlineMarkdown(content)}</span>
          </p>
        );
      })}
    </div>
  );
}

function renderInlineMarkdown(text: string): React.ReactNode[] {
  // Divide em tokens **negrito** e *itálico*
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-extrabold text-fg">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={idx} className="italic opacity-90">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function createWelcomeMessage(profileId: ProfileId, diagnostic?: Diagnostic | null): AiChatMessage {
  return {
    id: `welcome-${profileId}-${Date.now()}`,
    role: "assistant",
    content: diagnostic ? `Olá! Sou o FinBot. Seu match é **${personalize(profileId,diagnostic).name}**. Vamos trabalhar ${personalize(profileId,diagnostic).focus.toLowerCase()} com exemplos do seu universo.` : PROFILE_COACH_VOICE[profileId].greeting,
    timestamp: new Date().toISOString(),
    provider: "finpop-engine",
  };
}

export function MentorView() {
  const profileId = useFinPopStore((s) => s.profile);
  const userName = useFinPopStore((s) => s.name);
  const xp = useFinPopStore((s) => s.xp);
  const scores = useFinPopStore((s) => s.scores);
  const completed = useFinPopStore((s) => s.completed);

  const diagnostic = useFinPopStore((s) => s.diagnostic);
  const experience = personalize(profileId, diagnostic, xp);
  const identity = experience.character?.id ?? profileId;
  const profile = PROFILES[profileId];
  const plan = diagnostic ? learningPlan(diagnostic, completed, scores) : null;
  const recommendedPhase =
    plan?.phases.find((p) => p.lessons.some((l) => l.id === plan.active)) ??
    plan?.phases[0] ??
    getPhase(profile.recommendedPhaseId);

  const [messages, setMessages] = useState<AiChatMessage[]>(() => [createWelcomeMessage(profileId, diagnostic)]);
  const [suggestions, setSuggestions] = useState<string[]>(() => experience.suggestions);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastProvider, setLastProvider] = useState<"gemini" | "openai" | "finpop-engine">("finpop-engine");
  const bottomRef = useRef<HTMLDivElement>(null);
  const prevProfileRef = useRef(identity);

  // Quando o usuário troca de perfil (ex: Modo Apresentação), atualiza saudação e sugestões
  useEffect(() => {
    if (prevProfileRef.current !== identity) {
      prevProfileRef.current = identity;
      setMessages([createWelcomeMessage(profileId, diagnostic)]);
      setSuggestions(experience.suggestions);
    }
  }, [identity, profileId, diagnostic]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  const sendMessage = useCallback(
    async (text: string) => {
      const clean = text.trim();
      if (!clean || loading) return;

      const userMsg: AiChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        content: clean,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setLoading(true);

      try {
        const res = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "chat",
            profileId,
            diagnostic,
            userName,
            xp,
            scores,
            message: clean,
            history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
          }),
        });

        const data = (await res.json()) as AiResponsePayload;
        const botMsg: AiChatMessage = {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply || "Não consegui processar agora. Tente novamente!",
          timestamp: new Date().toISOString(),
          provider: data.provider ?? "finpop-engine",
        };
        setMessages((prev) => [...prev, botMsg]);
        if (data.suggestions?.length) setSuggestions(data.suggestions);
        if (data.provider) setLastProvider(data.provider);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: "assistant",
            content: "Tive um soluço de conexão, mas já estou de volta! Pode repetir sua dúvida?",
            timestamp: new Date().toISOString(),
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [loading, profileId, userName, xp, scores, messages, diagnostic],
  );

  const resetChat = () => {
    setMessages([createWelcomeMessage(profileId, diagnostic)]);
    setSuggestions(experience.suggestions);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* ── Cabeçalho do Mentor IA ── */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow flex items-center gap-1.5 text-pink-600 dark:text-pink-400">
            <Sparkles className="h-3.5 w-3.5" /> Inteligência Artificial Personalizada
          </p>
          <h1 className="text-2xl font-extrabold sm:text-3xl">FinBot · Mentor Pop IA</h1>
          <p className="mt-0.5 text-sm text-muted">
            Conselhos financeiros e simulações adaptados ao perfil <b className="text-fg">{experience.name}</b>.
          </p>
        </div>
        <button
          onClick={resetChat}
          className="focus-ring flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-line px-3 py-2 text-xs font-extrabold uppercase text-muted hover:bg-surface-2 hover:text-fg"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Nova conversa
        </button>
      </header>

      {/* ── Banner de contexto do Arquétipo ativo ── */}
      <div
        className="card flex flex-wrap items-center justify-between gap-3 p-4"
        style={{ borderColor: `${experience.color}55`, background: `linear-gradient(135deg, ${experience.color}14, transparent 75%)` }}
      >
        <div className="flex items-center gap-3">
          {experience.character?<CharacterMark character={experience.character} size={46}/>:<span className="text-3xl">{experience.emoji}</span>}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-extrabold">{experience.name}</span>
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase text-white"
                style={{ background: experience.color }}
              >
                {experience.archetype}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted">
              Foco atual: <b className="text-fg">{recommendedPhase.code} — {recommendedPhase.title}</b>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-muted">
            {lastProvider === "gemini"
              ? "✨ Google Gemini"
              : lastProvider === "openai"
                ? "✨ OpenAI GPT"
                : "⚡ Motor Especialista FinPop"}
          </span>
          <Link
            href="/trilha"
            className="focus-ring inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold uppercase"
            style={{ color: experience.color, background: `${experience.color}1a` }}
          >
            <Compass className="h-3.5 w-3.5" /> Trilha
          </Link>
        </div>
      </div>

      {/* ── Área de mensagens ── */}
      <div className="card flex min-h-[380px] max-h-[540px] flex-col gap-4 overflow-y-auto p-4 sm:p-5">
        <AnimatePresence initial={false}>
          {messages.map((m) => {
            const isUser = m.role === "user";
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={cn("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}
              >
                {isUser ? (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-violet-400">
                    <User className="h-5 w-5" />
                  </div>
                ) : (
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow"
                    style={{ background: `linear-gradient(135deg, ${experience.theme.color}, ${experience.theme.secondary})` }}
                  >
                    <Bot className="h-5 w-5" />
                  </div>
                )}

                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-3",
                    isUser
                      ? "rounded-tr-sm bg-violet-600 text-sm font-semibold text-white"
                      : "rounded-tl-sm border-2 border-line bg-surface-2 text-fg",
                  )}
                >
                  {isUser ? <p>{m.content}</p> : <FormattedAiText text={m.content} />}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white"
              style={{ background: experience.color }}
            >
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
            <div className="rounded-2xl rounded-tl-sm border-2 border-line bg-surface-2 px-4 py-3 text-xs font-extrabold text-muted">
              FinBot está analisando seu perfil {experience.name}...
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* ── Sugestões rápidas de perguntas do Perfil Pop ── */}
      <div>
        <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-muted">
          Perguntas recomendadas para {experience.name}:
        </p>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              disabled={loading}
              onClick={() => void sendMessage(s)}
              className="focus-ring flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-line bg-surface px-3 py-2 text-left text-xs font-bold transition-colors hover:border-violet-500/50 hover:bg-surface-2 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: experience.color }} />
              <span>{s}</span>
              <ArrowRight className="h-3 w-3 shrink-0 text-muted" />
            </button>
          ))}
        </div>
      </div>

      {/* ── Input de envio ── */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="card flex items-center gap-2 p-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          placeholder={`Pergunte ao FinBot (ex.: "Ganho R$ 1.800, como divido no 50-30-20?")...`}
          className="focus-ring h-11 flex-1 rounded-xl bg-transparent px-3 text-sm font-semibold placeholder:text-subtle"
        />
        <Button type="submit" variant="violet" size="md" disabled={loading || !input.trim()}>
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Perguntar</span>
        </Button>
      </form>
    </div>
  );
}

