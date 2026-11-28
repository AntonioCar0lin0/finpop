import { NextResponse } from "next/server";
import { LEAGUE_SEED } from "@/data/gamification";
import { listUsers } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/leaderboard?userId=... — Liga semanal (seed + jogadores reais do banco local) */
export async function GET(req: Request) {
  const me = new URL(req.url).searchParams.get("userId");
  const users = await listUsers();

  const real = users
    // outros jogadores reais (com nome definido e ativos nos últimos 7 dias)
    .filter(
      (u) =>
        u.userId !== me &&
        u.name &&
        u.name !== "Você" &&
        Date.now() - new Date(u.updatedAt).getTime() < 7 * 86400000,
    )
    .slice(0, 20)
    .map((u) => ({ id: u.userId, name: u.name || "Jogador", xp: u.weeklyXp, emoji: "🙂", isMe: false }));

  const seed = LEAGUE_SEED.map((s, i) => ({ id: `seed-${i}`, ...s, isMe: false }));
  const mine = users.find((u) => u.userId === me);

  const rows = [...seed, ...real];
  if (mine) rows.push({ id: mine.userId, name: mine.name || "Você", xp: mine.weeklyXp, emoji: "⭐", isMe: true });

  rows.sort((a, b) => b.xp - a.xp);
  return NextResponse.json({ league: "Liga Esmeralda", rows: rows.slice(0, 30) });
}
