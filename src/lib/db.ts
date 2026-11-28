import { promises as fs } from "fs";
import os from "os";
import path from "path";

// ─────────────────────────────────────────────────────────────
// Banco de dados JSON local (zero configuração).
// Persistido em .finpop-data/db.json na raiz do projeto,
// com fallback automático para os.tmpdir() em ambientes serverless
// (ex.: Vercel) e tolerância a locks do OneDrive no Windows.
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

const LOCAL_DIR = path.join(process.cwd(), ".finpop-data");
const TMP_DIR = path.join(os.tmpdir(), ".finpop-data");
let activeDir = LOCAL_DIR;

let queue: Promise<unknown> = Promise.resolve();

async function readFromFile(dir: string): Promise<DB | null> {
  try {
    const raw = await fs.readFile(path.join(dir, "db.json"), "utf8");
    const parsed = JSON.parse(raw) as DB;
    if (parsed && parsed.users) return parsed;
  } catch {
    /* arquivo ainda não existe */
  }
  return null;
}

async function read(): Promise<DB> {
  const primary = await readFromFile(activeDir);
  if (primary) return primary;
  if (activeDir !== LOCAL_DIR) {
    const fallback = await readFromFile(LOCAL_DIR);
    if (fallback) return fallback;
  }
  return { version: 1, users: {} };
}

async function writeToDir(dir: string, payload: string) {
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, "db.json");
  const tmp = `${file}.${process.pid}.tmp`;
  try {
    await fs.writeFile(tmp, payload, "utf8");
    await fs.rename(tmp, file);
  } catch {
    // No Windows + OneDrive, fs.rename pode falhar com EPERM se o arquivo estiver em sync
    await fs.rm(tmp, { force: true }).catch(() => undefined);
    await fs.writeFile(file, payload, "utf8");
  }
}

async function write(db: DB) {
  const payload = JSON.stringify(db, null, 2);
  try {
    await writeToDir(activeDir, payload);
  } catch {
    // Em ambientes read-only (como Vercel), faz fallback automático para /tmp
    activeDir = TMP_DIR;
    await writeToDir(activeDir, payload);
  }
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
