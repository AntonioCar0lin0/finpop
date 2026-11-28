"use client";

import { ArchetypeCard } from "./ArchetypeCard";
import { DailyMissions } from "./DailyMissions";
import { StatsPill } from "./StatsPill";

export function RightSidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-[340px] shrink-0 flex-col gap-5 overflow-y-auto py-6 pr-6 xl:flex">
      <StatsPill />
      <ArchetypeCard />
      <DailyMissions />
      <p className="px-2 pb-4 text-[11px] leading-relaxed text-subtle">
        FinPop é um projeto educacional. Conteúdo não constitui recomendação de investimento. Taxas e valores são
        premissas didáticas.
      </p>
    </aside>
  );
}
