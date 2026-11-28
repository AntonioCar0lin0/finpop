import { promises as fs } from "fs";
import path from "path";

// ─────────────────────────────────────────────────────────────
// Banco de dados JSON local (zero configuração).
// Persistido em .finpop-data/db.json na raiz do projeto.
// ─────────────────────────────────────────────────────────────

export interface ProgressRecord {
  userId: string;
  name: string;
  profile: string | null;
  xp: number;
  weeklyXp: number;
  streak: number;
  coins: number;
  completedLessons: number;
  snapshot: unknown;
  updatedAt: string;
}

interface DB {
  version: 1;
  users: Record<string, ProgressRecord>;
}

const DIR = path.join(process.cwd(), ".finpop-data");
const FILE = path.join(DIR, "db.json");

let queue: Promise<unknown> = Promise.resolve();

async function read(): Promise<DB> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    const parsed = JSON.parse(raw) as DB;
    if (parsed && parsed.users) return parsed;
  } catch {
    /* primeiro acesso */
  }
  return { version: 1, users: {} };
}

async function write(db: DB) {
  await fs.mkdir(DIR, { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, FILE);
}

/** Serializa escritas para evitar condição de corrida */
function serialized<T>(fn: () => Promise<T>): Promise<T> {
  const next = queue.then(fn, fn);
  queue = next.catch(() => undefined);
  return next;
}

export async function getProgress(userId: string) {
  const db = await read();
  return db.users[userId] ?? null;
}

export function saveProgress(rec: ProgressRecord) {
  return serialized(async () => {
    const db = await read();
    db.users[rec.userId] = rec;
    await write(db);
    return rec;
  });
}

export async function listUsers() {
  const db = await read();
  return Object.values(db.users);
}
