"use client";

import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from "recharts";
import { PROFILES } from "@/data/profiles";
import { scoresToPercent } from "@/lib/placement";
import { PROFILE_IDS, type ProfileId, type Scores } from "@/lib/types";

/** Gráfico Radar de 5 eixos comportamentais */
export function PopRadar({ scores, active, height = 300 }: { scores: Scores; active: ProfileId; height?: number }) {
  const pct = scoresToPercent(scores);
  const color = PROFILES[active].color;
  const data = PROFILE_IDS.map((id) => ({
    id,
    axis: `${PROFILES[id].emoji} ${PROFILES[id].axisLabel}`,
    character: PROFILES[id].character,
    value: Math.max(pct[id], 4), // piso visual para o polígono não colapsar
    real: pct[id],
  }));

  return (
    <div style={{ height }} className="w-full" role="img" aria-label={`Radar comportamental: ${data.map((d) => `${d.axis} ${d.real}%`).join(", ")}`}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="64%" margin={{ top: 12, right: 44, bottom: 12, left: 44 }}>
          <PolarGrid stroke="rgb(var(--line-strong))" strokeOpacity={0.6} />
          <PolarAngleAxis
            dataKey="axis"
            tick={({ x, y, payload, textAnchor }) => {
              const d = data.find((x2) => x2.axis === payload.value)!;
              const isActive = d.id === active;
              const top = Number(y) < height * 0.3;
              return (
                <g transform={`translate(${x},${y})`}>
                  <text
                    textAnchor={textAnchor}
                    fontSize={11}
                    fontWeight={800}
                    fill={isActive ? PROFILES[d.id].color : "rgb(var(--muted))"}
                    dy={top ? -16 : 4}
                  >
                    {payload.value}
                  </text>
                  <text textAnchor={textAnchor} fontSize={11} fontWeight={700} fill="rgb(var(--subtle))" dy={top ? -2 : 18}>
                    {d.real}%
                  </text>
                </g>
              );
            }}
          />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          <Radar
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            fill={color}
            fillOpacity={0.28}
            dot={{ r: 4, fill: color, stroke: "rgb(var(--surface))", strokeWidth: 2 }}
            isAnimationActive={false}
          />
          <Tooltip
            cursor={false}
            content={({ active: a, payload }) => {
              if (!a || !payload?.length) return null;
              const d = payload[0].payload as (typeof data)[number];
              return (
                <div className="rounded-xl border-2 border-line bg-surface px-3 py-2 text-xs shadow-xl">
                  <p className="font-extrabold">{d.axis}</p>
                  <p className="text-muted">
                    {d.character}: <b className="text-fg">{d.real}%</b> das respostas
                  </p>
                </div>
              );
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
