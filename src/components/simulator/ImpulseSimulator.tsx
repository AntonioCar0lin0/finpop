"use client";

import { CreditCard, Scale } from "lucide-react";
import { useMemo, useState } from "react";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Slider } from "@/components/ui/slider";
import { PREMISSAS, simulateImpulse } from "@/lib/finance";
import { cn, formatBRL, formatCompactBRL } from "@/lib/utils";
import { axisTick, ChartTooltip, Field, LegendChips, SERIES, Stat } from "./shared";

export function ImpulseSimulator({ cdiAnual, onInteract }: { cdiAnual: number; onInteract: () => void }) {
  const [valor, setValor] = useState(2000);
  const [parcelas, setParcelas] = useState(10);
  const [taxa, setTaxa] = useState(PREMISSAS.rotativoMensal);
  const [teto, setTeto] = useState(true);

  const sim = useMemo(
    () => simulateImpulse({ valor, parcelas, rotativoMensal: taxa, cdiAnual, tetoLegal: teto }),
    [valor, parcelas, taxa, cdiAnual, teto],
  );
  const extra = sim.totalPagoRotativo - valor;
  const last = sim.pontos[sim.pontos.length - 1];
  const names = { divida: "Saldo devedor no rotativo", investido: "Investido a 100% do CDI" };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Valor da compra" value={formatBRL(valor)}>
          <Slider label="Valor da compra" color={SERIES.divida} min={200} max={10000} step={100} value={[valor]} onValueChange={([v]) => (setValor(v), onInteract())} />
        </Field>
        <Field label="Parcelas / prazo" value={`${parcelas}x de ${formatBRL(valor / parcelas)}`}>
          <Slider label="Número de parcelas" color={SERIES.investido} min={3} max={24} step={1} value={[parcelas]} onValueChange={([v]) => (setParcelas(v), onInteract())} />
        </Field>
        <Field label="Juros do rotativo" value={`${(taxa * 100).toFixed(1).replace(".", ",")}% a.m.`}>
          <Slider label="Juros do rotativo ao mês" color={SERIES.divida} min={0.06} max={0.16} step={0.005} value={[taxa]} onValueChange={([v]) => (setTaxa(v), onInteract())} />
        </Field>
        <div className="flex items-end">
          <button
            onClick={() => (setTeto((t) => !t), onInteract())}
            role="switch"
            aria-checked={teto}
            className="focus-ring flex w-full items-center gap-3 rounded-2xl border-2 border-line p-3 text-left"
          >
            <span className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", teto ? "bg-emerald-500" : "bg-line-strong")}>
              <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", teto ? "left-[22px]" : "left-0.5")} />
            </span>
            <span className="text-xs font-semibold leading-snug text-muted">
              <b className="text-fg">Teto legal do rotativo</b> (Lei 14.690/2023): juros + encargos limitados a 100% da dívida original
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="À vista no Pix" value={formatBRL(sim.aVista)} hint="com 5% de desconto" />
        <Stat label="Parcelado s/ juros" value={formatBRL(valor)} hint={`${parcelas}x de ${formatBRL(sim.parcela)}`} />
        <Stat
          label="No rotativo"
          value={sim.quitou ? formatBRL(sim.totalPagoRotativo) : "Impagável"}
          hint={sim.quitou ? `${sim.mesesQuitar} meses · ${formatBRL(sim.jurosRotativo)} de juros` : "a parcela não cobre os juros"}
          color={SERIES.divida}
          emphasis
        />
        <Stat
          label="Se investisse"
          value={formatBRL(sim.investidoLiquido)}
          hint={`+${formatBRL(sim.rendimentoLiquido)} líquido de IR`}
          color={SERIES.investido}
          emphasis
        />
      </div>

      <div className="card p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold">Pagando {formatBRL(sim.parcela)}/mês: dívida no rotativo × mesmo valor investido</h3>
          <LegendChips items={[{ color: SERIES.divida, label: names.divida }, { color: SERIES.investido, label: names.investido }]} />
        </div>
        <div className="h-[280px] w-full" role="img" aria-label={`Gráfico: saldo devedor no rotativo versus investimento mensal de ${formatBRL(sim.parcela)} ao longo de ${last.mes} meses`}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sim.pontos} margin={{ top: 16, right: 64, bottom: 4, left: 4 }}>
              <CartesianGrid stroke="rgb(var(--line))" vertical={false} />
              <XAxis dataKey="mes" tick={axisTick} tickLine={false} axisLine={{ stroke: "rgb(var(--line))" }} tickFormatter={(m) => `${m}m`} minTickGap={16} />
              <YAxis tick={axisTick} tickLine={false} axisLine={false} tickFormatter={formatCompactBRL} width={64} />
              <ReferenceLine x={parcelas} stroke="rgb(var(--subtle))" strokeDasharray="4 4" label={{ value: "fim do parcelamento", fill: "rgb(var(--muted))", fontSize: 10, position: "insideTopLeft" }} />
              <Tooltip
                cursor={{ stroke: "rgb(var(--line-strong))", strokeWidth: 1.5 }}
                content={<ChartTooltip labelFormatter={(l) => `Mês ${l}`} names={names} />}
              />
              <Line type="monotone" dataKey="divida" stroke={SERIES.divida} strokeWidth={2.5} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "rgb(var(--surface))" }}
                label={endLabel(sim.pontos.length, SERIES.divida)} isAnimationActive={false} />
              <Line type="monotone" dataKey="investido" stroke={SERIES.investido} strokeWidth={2.5} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "rgb(var(--surface))" }}
                label={endLabel(sim.pontos.length, SERIES.investido)} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex gap-3 rounded-2xl border-2 border-rose-500/40 bg-rose-500/10 p-4">
        <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
        <p className="text-sm font-semibold leading-relaxed">
          {sim.quitou ? (
            <>
              No rotativo, essa compra de <b>{formatBRL(valor)}</b> custaria <b className="text-rose-500">{formatBRL(extra)} a mais</b> (
              {Math.round((extra / valor) * 100)}% do valor). Investindo a mesma parcela, você teria{" "}
              <b className="text-sky-600 dark:text-sky-400">{formatBRL(sim.investidoLiquido)}</b> em {parcelas} meses — e poderia comprar à vista
              com desconto.
            </>
          ) : (
            <>
              Com {formatBRL(sim.parcela)}/mês a {(taxa * 100).toFixed(1).replace(".", ",")}% a.m., os juros crescem mais rápido que o pagamento:
              a dívida <b className="text-rose-500">nunca seria quitada</b>. Ative o teto legal ou reduza o prazo para ver a diferença.
            </>
          )}
        </p>
      </div>
      <p className="flex items-center gap-1.5 text-[11px] text-subtle">
        <Scale className="h-3.5 w-3.5" /> Simulação educativa. Rotativo pago com o valor da parcela todo mês; investimento com IR regressivo.
      </p>
    </div>
  );
}

/** Rótulo direto apenas no último ponto da série */
function endLabel(n: number, color: string) {
  // eslint-disable-next-line react/display-name
  return (props: { x?: number | string; y?: number | string; value?: number | string; index?: number }) => {
    if (props.index !== n - 1 || props.value === undefined) return <g />;
    return (
      <g>
        <circle cx={Number(props.x)} cy={Number(props.y)} r={4} fill={color} stroke="rgb(var(--surface))" strokeWidth={2} />
        <text x={Number(props.x) + 8} y={Number(props.y)} dy={4} fill="rgb(var(--fg))" fontSize={11} fontWeight={800}>
          {formatCompactBRL(Number(props.value))}
        </text>
      </g>
    );
  };
}
