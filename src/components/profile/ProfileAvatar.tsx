import { PROFILES } from "@/data/profiles";
import type { ProfileId } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Avatar estilizado do arquétipo (gradiente + emoji + base 3D) */
export function ProfileAvatar({
  id,
  size = 48,
  className,
  ring = false,
}: {
  id: ProfileId;
  size?: number;
  className?: string;
  ring?: boolean;
}) {
  const p = PROFILES[id];
  return (
    <div
      className={cn("relative inline-flex shrink-0 items-center justify-center rounded-full", className)}
      style={{
        width: size,
        height: size,
        background: `linear-gradient(145deg, ${p.gradient[0]}, ${p.gradient[1]})`,
        boxShadow: `0 ${Math.max(3, size / 14)}px 0 ${p.colorDark}${ring ? `, 0 0 0 3px rgb(var(--bg)), 0 0 0 6px ${p.color}` : ""}`,
      }}
      aria-hidden
    >
      <span style={{ fontSize: size * 0.5, lineHeight: 1 }}>{p.emoji}</span>
    </div>
  );
}
