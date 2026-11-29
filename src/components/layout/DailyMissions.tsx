"use client";

import { motion } from "framer-motion";
import { Check, Gift, Target } from "lucide-react";
import { DAILY_MISSIONS, type DailyMissionId } from "@/data/gamification";
import { PROFILES } from "@/data/profiles";
import { burst } from "@/lib/confetti";
import { cn } from "@/lib/utils";
import { useFinPopStore } from "@/store/useFinPopStore";
import { personalize } from "@/lib/personalization";

export function DailyMissions() {
  const daily = useFinPopStore((s) => s.daily);
  const profile = useFinPopStore((s) => s.profile);
  const claim = useFinPopStore((s) => s.claimMission);
  const togglePractical = useFinPopStore((s) => s.togglePractical);

  const diagnostic = useFinPopStore(s=>s.diagnostic);
  const experience = personalize(profile, diagnostic);
  const doneCount = daily.done.length;

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-base font-extrabold">
          <Target className="h-5 w-5 text-amber-500" /> Missões do Dia
        </h3>
        <span className="text-xs font-extrabold tabular-nums text-muted">
          {doneCount}/{DAILY_MISSIONS.length}
        </span>
      </div>
      <ul className="flex flex-col gap-2.5">
        {DAILY_MISSIONS.map((m) => {
          const done = daily.done.includes(m.id);
          const claimed = daily.claimed.includes(m.id);
          const title = m.id === "practical" ? `Missão prática: ${experience.mission}` : m.title;
          const reward = [m.reward.xp && `+${m.reward.xp} XP`, m.reward.coins && `+${m.reward.coins} 💎`]
            .filter(Boolean)
            .join(" · ");
          return (
            <li key={m.id} className="flex items-start gap-3">
              <motion.button
                whileTap={{ scale: 0.85 }}
                onClick={() => m.manual && togglePractical()}
                disabled={!m.manual || claimed}
                className={cn(
                  "focus-ring mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-colors",
                  done ? "border-emerald-500 bg-emerald-500 text-white" : "border-line-strong",
                  m.manual && !claimed && "cursor-pointer hover:border-emerald-500",
                )}
                aria-label={m.manual ? `Marcar: ${title}` : undefined}
                aria-pressed={m.manual ? done : undefined}
              >
                {done && <Check className="h-4 w-4" strokeWidth={3.5} />}
              </motion.button>
              <div className="min-w-0 flex-1">
                <p className={cn("text-[13px] font-bold leading-snug", claimed && "text-muted line-through")}>{title}</p>
                <p className="text-[11px] font-extrabold text-amber-500">{reward}</p>
              </div>
              {done && !claimed && (
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  onClick={() => {
                    claim(m.id as DailyMissionId);
                    burst(["#F59E0B", "#10B981", "#0EA5E9"]);
                  }}
                  className="focus-ring flex shrink-0 items-center gap-1 rounded-lg border-b-2 border-amber-700 bg-amber-500 px-2 py-1 text-[10px] font-extrabold uppercase text-white active:translate-y-0.5 active:border-b-0"
                >
                  <Gift className="h-3 w-3" /> Resgatar
                </motion.button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
