"use client";

import { Flame, Gem, Heart } from "lucide-react";
import { MAX_HEARTS, useFinPopStore } from "@/store/useFinPopStore";
import { cn } from "@/lib/utils";

export function StatsPill({ compact = false }: { compact?: boolean }) {
  const streak = useFinPopStore((s) => s.streak);
  const coins = useFinPopStore((s) => s.coins);
  const hearts = useFinPopStore((s) => s.hearts);

  const item = "flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 font-extrabold tabular-nums";
  return (
    <div className={cn("flex items-center justify-between gap-1", !compact && "card px-2 py-1.5")}>
      <div className={cn(item, "text-amber-500")} title="Ofensiva (dias seguidos)">
        <Flame className="h-5 w-5 fill-amber-500" />
        <span>{streak}</span>
        {!compact && <span className="hidden text-xs font-bold text-muted xl:inline">dias</span>}
      </div>
      <div className={cn(item, "text-sky-500")} title="FinCoins">
        <Gem className="h-5 w-5 fill-sky-500/30" />
        <span>{coins}</span>
      </div>
      <div className={cn(item, "text-rose-500")} title="Vidas">
        <Heart className="h-5 w-5 fill-rose-500" />
        <span>
          {hearts}
          {!compact && <span className="text-xs font-bold text-muted">/{MAX_HEARTS}</span>}
        </span>
      </div>
    </div>
  );
}
