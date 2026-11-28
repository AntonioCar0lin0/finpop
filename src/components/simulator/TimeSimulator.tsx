"use client";

import { Hourglass, Info } from "lucide-react";
import { useMemo, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Slider } from "@/components/ui/slider";
import { PREMISSAS, projectValues, simulateTime } from "@/lib/finance";
import { cn, formatBRL, formatCompactBRL, formatPct } from "@/lib/utils";
import { axisTick, ChartTooltip, Field, LegendChips, SERIES } from "./shared";

const PRESETS = [100, 300, 500];
const HORIZONS = [5, 10, 20];

export function TimeSimulator({ cdiAnual, onInteract }: { cdiAnual: number; onInteract: () => void }) {
  const [mensal, setMensal] = useState(300);
  const [anos, setAnos] = useState(10);

  const data = useMemo(() => simulateTime(mensal, anos, cdiAnual), [mensal, anos, cdiAnual]);
  const final = data[data.length - 1];
  const table = HORIZONS.map((h) => ({ h, ...projectValues(mensal, h, cdiAnual) }));

  const names = {
    carteira: "Carteira diversificada",
    cdi: "Tesouro Selic / CDB 100% CDI",
    poupanca: "Poupança",
    aportado: "Total aportado",
  };
  const series = [
    { key: "carteira", color: SERIES.carteira, label: `${names.carteira} (${formatPct(PREMISSAS.carteiraAnual, 0)} a.a.*)` },
    { key: "cdi", color: SERIES.cdi, label: `${names.cdi} (${formatPct(cdiAnual)} a.a.)` },
    { key: "poupanca", color: SERIES.poupanca, label: `${names.poupanca} (${formatPct(PREMISSAS.poupancaAnual, 2)} a.a.)` },
  ] as const;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-bold text-muted">Aporte mensal</p>
          <div className="mb-3 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Aporte mensal">
            {PRESETS.map((v) => (
              <button
                key={v}
                role="radio"
                aria-checked={mensal === v}
                onClick={() => (setMensal(v), onInteract())}
                className={cn(
                  "focus-ring rounded-xl border-2 border-b-4 py-2 text-sm font-extrabold tabular-nums transition-colors",
                  mensal === v ? "border-violet-500 bg-violet-500/10 text-violet-500 dark:text-violet-300" : "border-line hover:bg-surface-2",
                )}
              >
                R$ {v}
              </button>
            ))}
          </div>
          <Field label="Valor personalizado" value={`${formatBRL(mensal)}/mês`}>
            <Slider label="Aporte mensal personalizado" color={SERIES.carteira} min={50} max={3000} step={50} value={[mensal]} onValueChange={([v]) => (setMensal(v), onInteract())} />
          </Field>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold text-muted">Horizonte</p>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Horizonte em anos">
            {HORIZONS.map((h) => (
              <button
                key={h}
                role="radio"
                aria-checked={anos === h}
                onClick={() => (setAnos(h), onInteract())}
                className={cn(
                  "focus-ring rounded-xl border-2 border-b-4 py-2 text-sm font-extrabold transition-colors",
                  anos === h ? "border-sky-500 bg-sky-500/10 text-sky-600 dark:text-sky-300" : "border-line hover:bg-surface-2",
                )}
              >
                {h} anos
              </button>
            ))}
          </div>
          <div className="mt-4 rounded-2xl bg-surface-2 p-3">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted">Em {anos} anos você aporta</p>
            <p className="text-xl font-extrabold tabular-nums">{formatBRL(final.aportado)}</p>
            <p className="text-xs font-semibold text-muted">
              Na carteira diversificada, os juros somariam <b className="text-fg">{formatBRL(final.carteira - final.aportado)}</b>
            </p>
          </div>
        </div>
      </div>

      <div className="card p-4">
        <div className="mb-3 flex flex-col gap-2">
          <h3 className="text-sm font-extrabold">
            {formatBRL(mensal)}/mês durante {anos} anos (valores líquidos de IR)
          </h3>
          <LegendChips items={[...series.map((s) => ({ color: s.color, label: s.label })), { color: SERIES.aportado, label: names.aportado, dashed: true }]} />
        </div>
        <div className="h-[300px] w-full" role="img" aria-label={`Projeção de ${formatBRL(mensal)} por mês em ${anos} anos: poupança ${formatBRL(final.poupanca)}, CDI ${formatBRL(final.cdi)}, carteira ${formatBRL(final.carteira)}`}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 16, right: 72, bottom: 4, left: 4 }}>
              <CartesianGrid stroke="rgb(var(--line))" vertical={false} />
              <XAxis dataKey="ano" tick={axisTick} tickLine={false} axisLine={{ stroke: "rgb(var(--line))" }} tickFormatter={(a) => `${a}a`} />
              <YAxis tick={axisTick} tickLine={false} axisLine={false} tickFormatter={formatCompactBRL} width={64} />
              <Tooltip
                cursor={{ stroke: "rgb(var(--line-strong))", strokeWidth: 1.5 }}
                content={<ChartTooltip labelFormatter={(l) => `Ano ${l}`} names={names} />}
              />
              <Line type="monotone" dataKey="aportado" stroke={SERIES.aportado} strokeWidth={2} strokeDasharray="5 5" dot={false} isAnimationActive={false} />
              {series.map((s) => (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  stroke={s.color}
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5, strokeWidth: 2, stroke: "rgb(var(--surface))" }}
                  isAnimationActive={false}
                  label={(props: { x?: number | string; y?: number | string; index?: number; value?: number | string }) =>
                    props.index === data.length - 1 ? (
                      <g>
                        <circle cx={Number(props.x)} cy={Number(props.y)} r={4} fill={s.color} stroke="rgb(var(--surface))" strokeWidth={2} />
                        <text x={Number(props.x) + 8} y={Number(props.y)} dy={4} fill="rgb(var(--fg))" fontSize={11} fontWeight={800}>
                          {formatCompactBRL(Number(props.value))}
                        </text>
                      </g>
                    ) : (
                      <g />
                    )
                  }
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tabela (visão acessível) */}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[440px] text-sm">
          <caption className="px-4 pt-4 text-left text-sm font-extrabold">
            <span className="flex items-center gap-2">
              <Hourglass className="h-4 w-4 text-violet-400" /> O poder do tempo com {formatBRL(mensal)}/mês
            </span>
          </caption>
          <thead>
            <tr className="text-left text-[11px] font-extrabold uppercase tracking-wider text-muted">
              <th className="px-4 py-3">Onde</th>
              {table.map((t) => (
                <th key={t.h} className={cn("px-4 py-3 text-right", t.h === anos && "text-fg")}>
                  {t.h} anos
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="tabular-nums">
            <tr className="border-t-2 border-line text-muted">
              <td className="px-4 py-2.5 font-bold">Total aportado</td>
              {table.map((t) => (
                <td key={t.h} className="px-4 py-2.5 text-right font-semibold">{formatBRL(t.aportado)}</td>
              ))}
            </tr>
            {(
              [
                ["poupanca", names.poupanca, SERIES.poupanca],
                ["cdi", names.cdi, SERIES.cdi],
                ["carteira", names.carteira, SERIES.carteira],
              ] as const
            ).map(([k, label, color]) => (
              <tr key={k} className="border-t-2 border-line">
                <td className="px-4 py-2.5 font-bold">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: color }} /> {label}
                  </span>
                </td>
                {table.map((t) => (
                  <td key={t.h} className={cn("px-4 py-2.5 text-right font-extrabold", t.h === anos && "bg-surface-2")}>
                    {formatBRL(t[k])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="flex gap-1.5 text-[11px] leading-relaxed text-subtle">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Premissas educacionais: poupança 0,5% a.m. + TR (isenta de IR); CDI ajustável nas premissas, com IR de 15% sobre o ganho;
        *carteira diversificada (IPCA+, FIIs, ações/ETFs) com retorno hipotético de 12% a.a. e IR de 15% — rentabilidade passada não garante
        rentabilidade futura. Valores nominais, sem descontar inflação.
      </p>
    </div>
  );
}
