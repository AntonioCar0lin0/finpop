"use client";

import { cn, formatBRL } from "@/lib/utils";

// Paleta validada (scripts/validate_palette — dark #111827 e light #FFFFFF)
export const SERIES = {
  divida: "#F43F5E",
  investido: "#0284C7",
  poupanca: "#D97706",
  cdi: "#0284C7",
  carteira: "#8B5CF6",
  aportado: "rgb(var(--subtle))",
};

export const axisTick = { fill: "rgb(var(--muted))", fontSize: 11, fontWeight: 600 };

export function ChartTooltip({
  active,
  payload,
  label,
  labelFormatter,
  names,
}: {
  active?: boolean;
  payload?: { dataKey: string; value: number; color: string }[];
  label?: number | string;
  labelFormatter: (l: number | string) => string;
  names: Record<string, string>;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-[180px] rounded-xl border-2 border-line bg-surface px-3 py-2 text-xs shadow-xl">
      <p className="mb-1.5 font-extrabold">{labelFormatter(label ?? "")}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 font-semibold text-muted">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />
            {names[p.dataKey] ?? p.dataKey}
          </span>
          <span className="font-extrabold tabular-nums text-fg">{formatBRL(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  color,
  emphasis,
}: {
  label: string;
  value: string;
  hint?: string;
  color?: string;
  emphasis?: boolean;
}) {
  return (
    <div className={cn("rounded-2xl border-2 p-3.5", emphasis ? "" : "border-line")} style={emphasis && color ? { borderColor: color, background: `${color}10` } : undefined}>
      <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted">
        {color && <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />}
        {label}
      </p>
      <p className="mt-1 text-xl font-extrabold tabular-nums">{value}</p>
      {hint && <p className="mt-0.5 text-[11px] font-semibold text-muted">{hint}</p>}
    </div>
  );
}

export function Field({ label, value, children }: { label: string; value: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-sm font-bold text-muted">{label}</span>
        <span className="text-base font-extrabold tabular-nums">{value}</span>
      </div>
      {children}
    </div>
  );
}

export function LegendChips({ items }: { items: { color: string; label: string; dashed?: boolean }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5 text-xs font-bold text-muted">
          <svg width="18" height="8" aria-hidden>
            <line x1="1" y1="4" x2="17" y2="4" stroke={i.color} strokeWidth="2.5" strokeDasharray={i.dashed ? "3 3" : undefined} strokeLinecap="round" />
          </svg>
          {i.label}
        </li>
      ))}
    </ul>
  );
}
