"use client";

import { motion, useAnimationControls } from "framer-motion";
import { Check, FastForward, Lock, Star, Trophy } from "lucide-react";
import { forwardRef, useImperativeHandle } from "react";
import type { Lesson, NodeStatus, Phase } from "@/lib/types";
import { cn } from "@/lib/utils";

export const GOLD = "#F5B70A";
export const GOLD_DARK = "#B7860B";

export interface TrailNodeHandle {
  shake: () => void;
}

interface Props {
  lesson: Lesson;
  phase: Phase;
  status: NodeStatus;
  selected: boolean;
  onClick: () => void;
}

export function nodePalette(status: NodeStatus, phase: Phase) {
  switch (status) {
    case "completed":
      return { bg: "#10B981", shadow: "#047857", fg: "#fff" };
    case "skipped":
      return { bg: GOLD, shadow: GOLD_DARK, fg: "#fff" };
    case "active":
      return { bg: phase.color, shadow: phase.colorDark, fg: "#fff" };
    default:
      return { bg: "rgb(var(--surface-2))", shadow: "rgb(var(--line-strong))", fg: "rgb(var(--subtle))" };
  }
}

export const TrailNode = forwardRef<TrailNodeHandle, Props>(function TrailNode(
  { lesson, phase, status, selected, onClick },
  ref,
) {
  const controls = useAnimationControls();
  useImperativeHandle(ref, () => ({
    shake: () => void controls.start({ x: [0, -8, 8, -6, 6, -3, 0], transition: { duration: 0.45 } }),
  }));

  const boss = lesson.kind === "boss";
  const size = boss ? 84 : 72;
  const pal = nodePalette(status, phase);
  const Icon =
    status === "completed" ? Check : status === "skipped" ? FastForward : status === "locked" ? Lock : boss ? Trophy : Star;

  return (
    <motion.div animate={controls} className="relative" style={{ width: size, height: size }}>
      {status === "active" && (
        <>
          <span
            className="pointer-events-none absolute inset-[-10px] animate-pulse-ring rounded-full border-[5px]"
            style={{ borderColor: phase.color }}
          />
          <span
            className="pointer-events-none absolute inset-[-10px] rounded-full border-[5px] opacity-30"
            style={{ borderColor: phase.color }}
          />
        </>
      )}
      <motion.button
        type="button"
        onClick={onClick}
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.94, y: 4 }}
        transition={{ type: "spring", stiffness: 420, damping: 16 }}
        aria-label={`${lesson.kind === "boss" ? "Chefão" : `Lição ${lesson.code}`}: ${lesson.title} — ${
          { completed: "concluída", skipped: "nivelada pelo diagnóstico", active: "comece aqui", locked: "bloqueada" }[status]
        }`}
        aria-expanded={selected}
        className={cn("focus-ring relative flex h-full w-full items-center justify-center rounded-full")}
        style={{
          background: pal.bg,
          boxShadow: `0 ${boss ? 8 : 7}px 0 ${pal.shadow}${selected ? `, 0 0 0 4px rgb(var(--bg)), 0 0 0 7px ${pal.bg}` : ""}`,
          color: pal.fg,
        }}
      >
        <span className="pointer-events-none absolute left-[18%] top-[12%] h-[22%] w-[30%] rounded-full bg-white/25" />
        <Icon className={boss ? "h-9 w-9" : "h-8 w-8"} strokeWidth={3} fill={Icon === Star ? "currentColor" : "none"} />
      </motion.button>
    </motion.div>
  );
});
