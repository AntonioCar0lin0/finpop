"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/** Barra de progresso elástica (spring) com brilho */
export function ProgressBar({
  value,
  color = "#10B981",
  className,
  height = 16,
  label,
}: {
  value: number;
  color?: string;
  className?: string;
  height?: number;
  label?: string;
}) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(v)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn("relative w-full overflow-hidden rounded-full bg-surface-2 ring-1 ring-line", className)}
      style={{ height }}
    >
      <motion.div
        className="relative h-full rounded-full"
        style={{ background: color }}
        initial={false}
        animate={{ width: `${v}%` }}
        transition={{ type: "spring", stiffness: 120, damping: 14, mass: 0.8 }}
      >
        <div
          className="absolute left-2 right-2 top-[22%] rounded-full bg-white/30"
          style={{ height: Math.max(2, height * 0.22) }}
        />
      </motion.div>
    </div>
  );
}
