"use client";

import { Cloud, CloudOff, Loader2, Moon, RotateCcw, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useSyncStatus } from "@/components/providers/AppProviders";
import { useFinPopStore } from "@/store/useFinPopStore";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav";

export function LeftSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const theme = useFinPopStore((s) => s.theme);
  const toggleTheme = useFinPopStore((s) => s.toggleTheme);
  const resetProgress = useFinPopStore((s) => s.resetProgress);
  const sync = useSyncStatus();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[88px] flex-col border-r-2 border-line bg-background px-3 py-6 md:flex lg:w-[256px] lg:px-4">
      <Link href="/trilha" className="focus-ring mb-8 rounded-xl px-2 lg:px-3" aria-label="FinPop — início">
        <span className="hidden lg:block">
          <Logo />
        </span>
        <span className="block lg:hidden">
          <Logo className="[&>span]:hidden" />
        </span>
      </Link>

      <nav className="flex flex-col gap-1.5" aria-label="Navegação principal">
        {NAV_ITEMS.map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "focus-ring group flex items-center gap-4 rounded-2xl border-2 px-3 py-2.5 text-[15px] font-extrabold uppercase tracking-wide transition-colors",
                active
                  ? "border-violet-500/60 bg-violet-500/10 text-violet-400 dark:text-violet-300"
                  : "border-transparent text-muted hover:bg-surface-2 hover:text-fg",
              )}
              title={item.label}
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-110"
                style={{ background: `${item.color}22`, color: item.color }}
              >
                <Icon className="h-5 w-5" strokeWidth={2.5} />
              </span>
              <span className="hidden text-[13px] leading-tight lg:inline">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-1">
        <button
          onClick={() => router.push("/diagnostico")}
          className="focus-ring flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-bold text-muted hover:bg-surface-2 hover:text-fg"
          title="Refazer diagnóstico"
        >
          <RotateCcw className="h-4 w-4 shrink-0" />
          <span className="hidden lg:inline">Refazer diagnóstico</span>
        </button>
        <button
          onClick={toggleTheme}
          className="focus-ring flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-bold text-muted hover:bg-surface-2 hover:text-fg"
          title="Alternar tema"
        >
          {theme === "dark" ? <Sun className="h-4 w-4 shrink-0" /> : <Moon className="h-4 w-4 shrink-0" />}
          <span className="hidden lg:inline">{theme === "dark" ? "Tema claro" : "Tema escuro"}</span>
        </button>
        <button
          onClick={() => setConfirmReset(true)}
          className="focus-ring flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-bold text-muted hover:bg-surface-2 hover:text-rose-400"
          title="Zerar progresso"
        >
          <RotateCcw className="h-4 w-4 shrink-0 -scale-x-100" />
          <span className="hidden lg:inline">Zerar progresso</span>
        </button>
        <div className="mt-2 flex items-center gap-2 px-3 text-xs font-semibold text-subtle" title="Sincronização com o banco local">
          {sync === "saving" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : sync === "offline" ? (
            <CloudOff className="h-3.5 w-3.5 text-rose-400" />
          ) : (
            <Cloud className="h-3.5 w-3.5 text-emerald-500" />
          )}
          <span className="hidden lg:inline">
            {sync === "saving" ? "Salvando..." : sync === "offline" ? "Salvo só neste navegador" : "Progresso salvo"}
          </span>
        </div>
      </div>

      <Dialog open={confirmReset} onOpenChange={setConfirmReset}>
        <DialogContent
          title="Zerar todo o progresso?"
          description="Lições concluídas, XP, FinCoins e missões voltam ao estado inicial. Seu Perfil Pop é mantido."
        >
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setConfirmReset(false)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                resetProgress();
                setConfirmReset(false);
              }}
            >
              Zerar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
