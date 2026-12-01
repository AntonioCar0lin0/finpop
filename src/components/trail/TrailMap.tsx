"use client";

import { motion } from "framer-motion";
import { ArrowDown, Bot, Compass } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DailyMissions } from "@/components/layout/DailyMissions";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { CURRICULUM } from "@/data/curriculum";
import { PROFILES } from "@/data/profiles";
import {
  getActiveLessonId,
  getNodeStatus,
  getPhaseStatus,
  hasRiskTendency,
  recommendedPhaseIndex,
} from "@/lib/placement";
import { useFinPopStore } from "@/store/useFinPopStore";
import { CharacterMark } from "@/components/quiz/Multiverse";
import { learningPlan } from "@/lib/learning-plan";
import { personalize } from "@/lib/personalization";
import { PhaseSection } from "./PhaseSection";

export function TrailMap() {
  const profileId = useFinPopStore((s) => s.profile);
  const completed = useFinPopStore((s) => s.completed);
  const scores = useFinPopStore((s) => s.scores);
  const [selected, setSelected] = useState<string | null>(null);

  const diagnostic = useFinPopStore(s=>s.diagnostic);
  const experience = personalize(profileId, diagnostic);
  const profile = PROFILES[profileId];
  const plan = useMemo(()=>diagnostic ? learningPlan(diagnostic,completed,scores):null,[diagnostic,completed,scores]);
  const recIdx = recommendedPhaseIndex(profileId);
  const recommended = plan ? plan.phases.find(p=>p.lessons.some(l=>l.id===plan.active)) ?? plan.phases[0] : CURRICULUM[recIdx];
  const activeId = plan ? plan.active : getActiveLessonId(profileId, completed);
  const riskAlert = plan ? plan.risk : hasRiskTendency(profileId, scores);

  const model = useMemo(() => {
    let g = 0;
    return (plan?.phases ?? CURRICULUM).map((phase) => {
      const idx = CURRICULUM.findIndex(p=>p.id===phase.id);
      const start = g;
      g += phase.lessons.length;
      return {
        phase,
        idx,
        start,
        status: plan ? (phase.lessons.every(l=>completed[l.id]) ? "COMPLETED" as const : phase.id===recommended.id ? "CURRENT" as const : "UNLOCKED_NEXT" as const) : getPhaseStatus(idx, profileId, completed, scores),
        nodes: phase.lessons.map((l) => plan ? (completed[l.id] ? "completed" as const : l.id===activeId ? "active" as const : "locked" as const) : getNodeStatus(l.id, idx, profileId, completed, activeId, scores)),
      };
    });
  }, [profileId, completed, activeId, scores, plan, recommended.id]);

  // Ao trocar de perfil ou abrir a trilha: rolar até o nó ativo
  useEffect(() => {
    setSelected(null);
    const target = recommended.id;
    const el = target ? document.getElementById(target) : null;
    if (!el) return;
    const t = setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 250);
    return () => clearTimeout(t);
  }, [profileId, recommended.id]);

  return (
    <div>
      {/* Cabeçalho do nivelamento */}
      <motion.div
        key={experience.character?.id ?? profileId}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="card mb-8 flex items-center gap-4 p-4"
        style={{ borderColor: `${experience.color}55` }}
      >
        {experience.character?<CharacterMark character={experience.character} size={52}/>:<span className="text-4xl">{experience.emoji}</span>}
        <div className="min-w-0 flex-1">
          <p className="eyebrow flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5" /> Nivelamento do Diagnóstico Pop
          </p>
          <p className="mt-0.5 text-sm font-semibold leading-snug text-muted">
            Como <b className="text-fg">{experience.name}</b>,{" "}
            {Object.keys(completed).length > 0 ? "seu próximo passo é na " : "sua jornada começa na "}
            <b style={{ color: experience.color }}>{recommended.code}</b>.
            {!plan && recIdx > 0 && " As fases anteriores foram niveladas — revise quando quiser."}
            <span className="mt-2 block">Foco: {experience.focus}{experience.secondary.length>0 && " · Também: "+experience.secondary.map(s=>s.focus).join(", ")}</span>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/mentor"
            className="focus-ring flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-pink-500/40 bg-pink-500/10 px-3 py-2 text-xs font-extrabold uppercase text-pink-600 hover:bg-pink-500/20 dark:text-pink-400"
            title="Tirar dúvidas com o FinBot IA"
          >
            <Bot className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Mentor IA</span>
          </Link>
          <button
            onClick={() => document.getElementById(recommended.id)?.scrollIntoView({ behavior: "smooth" })}
            className="focus-ring hidden shrink-0 items-center gap-1 rounded-xl border-2 border-b-4 border-line px-3 py-2 text-xs font-extrabold uppercase text-muted hover:text-fg sm:flex"
          >
            Ir <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>

      {/* Visível no Mobile / Tablet / Notebooks menores (< 1280px) onde a RightSidebar fica oculta */}
      <div className="mb-8 xl:hidden">
        <DailyMissions />
      </div>

      <div className="flex flex-col gap-14">
        {model.map((m) => (
          <PhaseSection
            key={m.phase.id}
            phase={m.phase}
            phaseIndex={m.idx}
            globalStart={m.start}
            status={m.status}
            nodeStatuses={m.nodes}
            completed={completed}
            isRecommended={m.phase.id === recommended.id}
            showRiskAlert={riskAlert && m.phase.id === "fase-2-5" && m.status !== "COMPLETED"}
            userProfile={profileId}
            selectedId={selected}
            onSelect={setSelected}
          />
        ))}
      </div>

      <div className="mt-16 flex flex-col items-center gap-2 text-center">
        <span className="text-4xl">🏁</span>
        <p className="text-sm font-extrabold">Fim da trilha: Liberdade Financeira</p>
        <p className="max-w-xs text-xs text-muted">Novas unidades em breve: Imposto de Renda, Previdência e Empreendedorismo.</p>
      </div>
    </div>
  );
}
