"use client";

import { Moon, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoMark } from "@/components/brand/Logo";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { CharacterMark } from "@/components/quiz/Multiverse";
import { personalize } from "@/lib/personalization";
import { useFinPopStore } from "@/store/useFinPopStore";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav";
import { StatsPill } from "./StatsPill";

export function MobileTopBar() {
  const profile = useFinPopStore((s) => s.profile);
  const diagnostic = useFinPopStore((s) => s.diagnostic);
  const theme = useFinPopStore((s) => s.theme);
  const toggleTheme = useFinPopStore((s) => s.toggleTheme);
  const experience = personalize(profile, diagnostic);
  return (
    <header
      className="sticky z-30 flex items-center justify-between gap-2 border-b-2 border-line bg-background/90 px-4 py-2 backdrop-blur xl:hidden"
      style={{ top: "env(safe-area-inset-top, 0px)" }}
    >
      <Link href="/perfil" className="flex items-center gap-2" aria-label={`Meu Perfil Pop: ${experience.name}`}>
        <LogoMark className="h-8 w-8 md:hidden" />
        {experience.character ? (
          <CharacterMark character={experience.character} size={34} />
        ) : (
          <ProfileAvatar id={profile} size={34} />
        )}
      </Link>
      <StatsPill compact />
      <button
        onClick={toggleTheme}
        className="focus-ring rounded-xl p-2 text-muted hover:bg-surface-2"
        aria-label="Alternar tema"
      >
        {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </button>
    </header>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-line bg-background/95 backdrop-blur md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <ul className="grid grid-cols-5">
        {NAV_ITEMS.map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="focus-ring flex flex-col items-center gap-1 py-2.5"
              >
                <span
                  className={cn(
                    "flex h-9 w-12 items-center justify-center rounded-xl border-2 transition-all",
                    active ? "scale-105" : "border-transparent",
                  )}
                  style={active ? { borderColor: `${item.color}88`, background: `${item.color}1f`, color: item.color } : undefined}
                >
                  <Icon className={cn("h-5 w-5", !active && "text-muted")} strokeWidth={2.5} />
                </span>
                <span className={cn("text-[10px] font-extrabold uppercase tracking-wide", active ? "text-fg" : "text-muted")}>
                  {item.short}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
