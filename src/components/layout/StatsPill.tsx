"use client";

import { Flame, Gem, Heart } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toaster";
import { burst } from "@/lib/confetti";
import { MAX_HEARTS, REFILL_COST, useFinPopStore } from "@/store/useFinPopStore";
import { cn } from "@/lib/utils";

export function StatsPill({ compact = false }: { compact?: boolean }) {
  const streak = useFinPopStore((s) => s.streak);
  const coins = useFinPopStore((s) => s.coins);
  const hearts = useFinPopStore((s) => s.hearts);
  const refillHearts = useFinPopStore((s) => s.refillHearts);
  const push = useToast((s) => s.push);
  const [openHearts, setOpenHearts] = useState(false);

  const full = hearts >= MAX_HEARTS;
  const canAfford = coins >= REFILL_COST;

  const item = "flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 font-extrabold tabular-nums";
  return (
    <>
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
        <button
          type="button"
          onClick={() => setOpenHearts(true)}
          className={cn(item, "focus-ring text-rose-500 transition-colors hover:bg-rose-500/10")}
          title="Vidas (clique para recarregar)"
          aria-label={`Vidas: ${hearts} de ${MAX_HEARTS}. Clique para gerenciar`}
        >
          <Heart className="h-5 w-5 fill-rose-500" />
          <span>
            {hearts}
            {!compact && <span className="text-xs font-bold text-muted">/{MAX_HEARTS}</span>}
          </span>
        </button>
      </div>

      <Dialog open={openHearts} onOpenChange={setOpenHearts}>
        <DialogContent
          title="Suas Vidas (Saldo Emocional) ❤️"
          description="Cada erro em uma lição consome 1 vida. Suas vidas recarregam automaticamente todo dia ou podem ser recarregadas na hora com FinCoins."
        >
          <div className="flex flex-col items-center gap-4 py-2">
            <div className="flex items-center gap-2">
              {Array.from({ length: MAX_HEARTS }).map((_, i) => (
                <Heart
                  key={i}
                  className={cn("h-8 w-8 transition-transform", i < hearts ? "scale-105 fill-rose-500 text-rose-500" : "text-line-strong")}
                />
              ))}
            </div>
            <p className="text-sm font-extrabold">
              {full ? "Suas vidas estão 100% cheias!" : `Você tem ${hearts} de ${MAX_HEARTS} vidas disponíveis.`}
            </p>
            <Button
              size="lg"
              variant="sky"
              className="w-full"
              disabled={full || !canAfford}
              onClick={() => {
                if (refillHearts()) {
                  burst(["#F43F5E", "#0EA5E9", "#10B981"]);
                  push({
                    emoji: "❤️",
                    title: "Vidas recarregadas!",
                    description: `${MAX_HEARTS}/${MAX_HEARTS} vidas prontas para a trilha.`,
                    color: "#F43F5E",
                  });
                  setOpenHearts(false);
                }
              }}
            >
              <Heart className="h-5 w-5 fill-white" />
              {full ? "Vidas completas" : `Recarregar para ${MAX_HEARTS} vidas · ${REFILL_COST} 💎`}
            </Button>
            {!full && !canAfford && (
              <p className="text-xs font-semibold text-rose-400">
                FinCoins insuficientes ({coins}/{REFILL_COST} 💎). Complete lições ou missões para ganhar mais!
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
