import { NextResponse } from "next/server";
import { getProgress, saveProgress, type ProgressRecord } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PROFILES = new Set(["regina", "peter", "jordan", "julius", "hermione"]);
const num = (v: unknown, max = 1e7) => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(max, v)) : 0);

/** GET /api/progress?userId=... — restaura o progresso salvo */
export async function GET(req: Request) {
  const userId = new URL(req.url).searchParams.get("userId");
  if (!userId) return NextResponse.json({ error: "userId obrigatório" }, { status: 400 });
  const rec = await getProgress(userId);
  if (!rec) return NextResponse.json({ error: "não encontrado" }, { status: 404 });
  return NextResponse.json(rec);
}

/** PUT /api/progress — salva/atualiza o progresso do usuário */
export async function PUT(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  const userId = typeof body.userId === "string" ? body.userId.slice(0, 64) : "";
  if (!/^[\w-]{6,64}$/.test(userId)) return NextResponse.json({ error: "userId inválido" }, { status: 400 });

  const rec: ProgressRecord = {
    userId,
    name: typeof body.name === "string" ? body.name.slice(0, 24) : "Você",
    profile: typeof body.profile === "string" && PROFILES.has(body.profile) ? body.profile : null,
    xp: num(body.xp),
    weeklyXp: num(body.weeklyXp),
    streak: num(body.streak, 10000),
    coins: num(body.coins),
    completedLessons: num(body.completedLessons, 100),
    snapshot: body.snapshot ?? null,
    updatedAt: new Date().toISOString(),
  };
  // Limite de tamanho do snapshot (~200 KB)
  if (JSON.stringify(rec.snapshot).length > 200_000) rec.snapshot = null;

  await saveProgress(rec);
  return NextResponse.json({ ok: true, updatedAt: rec.updatedAt });
}
