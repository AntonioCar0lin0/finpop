"use client";

import { useEffect, useRef, useState } from "react";
import { useFinPopStore } from "@/store/useFinPopStore";
import { personalize } from "@/lib/personalization";
import { Splash } from "./Splash";

/**
 * 1) Reidrata o Zustand só no cliente (evita mismatch de hidratação do Next)
 * 2) Aplica o tema (dark/light) no <html>
 * 3) Sincroniza o progresso com o banco JSON do servidor (/api/progress)
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const done = () => {
      useFinPopStore.getState().rollover();
      setHydrated(true);
    };
    const unsub = useFinPopStore.persist.onFinishHydration(done);
    void useFinPopStore.persist.rehydrate();
    if (useFinPopStore.persist.hasHydrated()) done();
    return unsub;
  }, []);

  const theme = useFinPopStore((s) => s.theme);
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme, hydrated]);

  const profile = useFinPopStore(s=>s.profile);
  const diagnostic = useFinPopStore(s=>s.diagnostic);
  useEffect(()=>{if(hydrated) document.documentElement.style.setProperty("--pop-accent",personalize(profile,diagnostic).color);},[hydrated,profile,diagnostic]);
  useServerSync(hydrated);

  if (!hydrated) return <Splash />;
  return <>{children}</>;
}

// ── Sincronização com o servidor ─────────────────────────────
export type SyncStatus = "idle" | "saving" | "saved" | "offline";

let lastStatus: SyncStatus = "idle";
const listeners = new Set<(s: SyncStatus) => void>();
function emit(s: SyncStatus) {
  lastStatus = s;
  listeners.forEach((fn) => fn(s));
}

function useServerSync(enabled: boolean) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const push = async () => {
      const s = useFinPopStore.getState();
      emit("saving");
      try {
        const snapshot = JSON.parse(localStorage.getItem("finpop-store-v1") ?? "null");
        const res = await fetch("/api/progress", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: s.userId,
            name: s.name || "Você",
            profile: s.hasOnboarded ? s.profile : null,
            xp: s.xp,
            weeklyXp: s.weekly.xp,
            streak: s.streak,
            coins: s.coins,
            completedLessons: Object.keys(s.completed).length,
            snapshot,
          }),
        });
        emit(res.ok ? "saved" : "offline");
      } catch {
        emit("offline");
      }
    };

    void push();
    const unsub = useFinPopStore.subscribe(() => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(push, 900);
    });
    return () => {
      unsub();
      if (timer.current) clearTimeout(timer.current);
    };
  }, [enabled]);
}

export function useSyncStatus() {
  const [status, setStatus] = useState<SyncStatus>(lastStatus);
  useEffect(() => {
    listeners.add(setStatus);
    return () => {
      listeners.delete(setStatus);
    };
  }, []);
  return status;
}
