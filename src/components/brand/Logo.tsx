import { cn } from "@/lib/utils";

/** Marca FinPop: moeda "pop" com faísca + wordmark */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("h-9 w-9", className)} aria-hidden>
      <defs>
        <linearGradient id="fp-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#A78BFA" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <rect x="2" y="4" width="36" height="34" rx="11" fill="#5B21B6" />
      <rect x="2" y="2" width="36" height="33" rx="11" fill="url(#fp-g)" />
      <path
        d="M14 27V12.5h10.2M14 19.5h8"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx="28.5" cy="24.5" r="4.2" fill="#10B981" stroke="#fff" strokeWidth="2" />
    </svg>
  );
}

export function Logo({ size = "md", className }: { size?: "md" | "lg"; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className={size === "lg" ? "h-12 w-12" : "h-9 w-9"} />
      <span
        className={cn(
          "font-extrabold tracking-tight",
          size === "lg" ? "text-4xl" : "text-[26px]",
        )}
      >
        <span className="text-fg">fin</span>
        <span className="bg-gradient-to-r from-violet-400 to-violet-600 bg-clip-text text-transparent">pop</span>
      </span>
    </div>
  );
}
