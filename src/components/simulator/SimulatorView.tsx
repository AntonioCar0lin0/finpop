"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { CreditCard, SlidersHorizontal, TrendingUp } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { PREMISSAS } from "@/lib/finance";
import { formatPct } from "@/lib/utils";
import { useFinPopStore } from "@/store/useFinPopStore";
import { personalize } from "@/lib/personalization";
import { ImpulseSimulator } from "./ImpulseSimulator";
import { TimeSimulator } from "./TimeSimulator";

export function SimulatorView() {
  const profile = useFinPopStore(s=>s.profile);
  const diagnostic = useFinPopStore(s=>s.diagnostic);
  const experience = personalize(profile, diagnostic);
  const [cdi, setCdi] = useState(PREMISSAS.cdiAnual);
  const markUsed = useFinPopStore((s) => s.markSimulatorUsed);
  const used = useRef(false);
  const onInteract = useCallback(() => {
    if (used.current) return;
    used.current = true;
    markUsed();
  }, [markUsed]);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="eyebrow">Simulador Real</p>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Veja o dinheiro trabalhando (contra ou a favor)</h1>
        <p className="mt-1 text-sm text-muted">Mexa nos controles — os gráficos recalculam em tempo real.</p>
      </header>

      <div className="card p-4" style={{borderColor:experience.color}}><b>{experience.emoji} Recomendado para {experience.name}</b><p className="text-sm text-muted">{experience.focus} · {experience.simulator==="impulso"?"Custo da Impulsividade":"Poder do Tempo"}</p></div>
      <details className="card group p-4">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-extrabold">
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-violet-400" /> Premissas do mercado
          </span>
          <span className="text-xs font-bold text-muted">CDI {formatPct(cdi)} a.a. · editar</span>
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 flex justify-between text-sm">
              <span className="font-bold text-muted">CDI / Selic anual</span>
              <span className="font-extrabold tabular-nums">{formatPct(cdi)}</span>
            </div>
            <Slider label="CDI anual" min={0.06} max={0.16} step={0.0025} value={[cdi]} onValueChange={([v]) => (setCdi(v), onInteract())} color="#0284C7" />
          </div>
          <p className="text-xs leading-relaxed text-muted">
            Taxa de referência para o CDB 100% CDI e o Tesouro Selic. Ajuste conforme a Selic do momento para manter a simulação realista.
          </p>
        </div>
      </details>

      <Tabs.Root key={experience.character?.id ?? profile} defaultValue={experience.simulator} className="flex flex-col gap-5">
        <Tabs.List className="grid grid-cols-2 gap-2 rounded-2xl bg-surface-2 p-1.5" aria-label="Simuladores">
          <Tabs.Trigger
            value="impulso"
            className="focus-ring flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-extrabold uppercase tracking-wide text-muted transition-colors data-[state=active]:bg-surface data-[state=active]:text-rose-500 data-[state=active]:shadow sm:text-sm"
          >
            <CreditCard className="h-4 w-4" /> Custo da Impulsividade
          </Tabs.Trigger>
          <Tabs.Trigger
            value="tempo"
            className="focus-ring flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-extrabold uppercase tracking-wide text-muted transition-colors data-[state=active]:bg-surface data-[state=active]:text-violet-500 data-[state=active]:shadow sm:text-sm"
          >
            <TrendingUp className="h-4 w-4" /> Poder do Tempo
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="impulso" className="focus-visible:outline-none">
          <ImpulseSimulator cdiAnual={cdi} onInteract={onInteract} />
        </Tabs.Content>
        <Tabs.Content value="tempo" className="focus-visible:outline-none">
          <TimeSimulator cdiAnual={cdi} onInteract={onInteract} />
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
