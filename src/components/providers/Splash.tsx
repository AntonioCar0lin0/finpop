import { Logo } from "@/components/brand/Logo";

export function Splash() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background">
      <Logo size="lg" />
      <div className="h-1.5 w-40 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full w-full animate-shimmer bg-[linear-gradient(90deg,transparent,#8B5CF6,#10B981,transparent)] bg-[length:200%_100%]" />
      </div>
    </div>
  );
}
