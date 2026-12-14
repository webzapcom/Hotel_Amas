import { promises as fs } from 'fs';
import path from 'path';
import { INITIAL_DB } from '@/data/seed';
import type { HotelAmasDB } from '@/types/amas';

const IS_VERCEL = process.env.VERCEL === '1';
const DATA_DIR = IS_VERCEL ? '/tmp/hotel-amas-data' : path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'hotel-amas-db.json');

let memoryFallback: HotelAmasDB | null = null;
let writeQueue: Promise<unknown> = Promise.resolve();

function hydrateDb(parsed: Partial<HotelAmasDB>): HotelAmasDB {
  return {
    settings: { ...INITIAL_DB.settings, ...(parsed.settings ?? {}) },
    plans: Array.isArray(parsed.plans) && parsed.plans.length > 0 ? parsed.plans : INITIAL_DB.plans,
    activities:
      Array.isArray(parsed.activities) && parsed.activities.length > 0
        ? parsed.activities
        : INITIAL_DB.activities,
    events: Array.isArray(parsed.events) ? parsed.events : INITIAL_DB.events,
    reservations: Array.isArray(parsed.reservations) ? parsed.reservations : INITIAL_DB.reservations,
  };
}

async function ensureDbFile(): Promise<HotelAmasDB> {
  try {
    const raw = await fs.readFile(DB_PATH, 'utf-8');
    const hydrated = hydrateDb(JSON.parse(raw) as Partial<HotelAmasDB>);
    memoryFallback = hydrated;
    return hydrated;
  } catch {
    if (memoryFallback) {
      return structuredClone(memoryFallback);
    }
    const seed = structuredClone(INITIAL_DB);
    memoryFallback = seed;
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(DB_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    } catch {
      // Fallback to in-memory seed if filesystem is read-only
    }
    return structuredClone(seed);
  }
}

export async function readDb(): Promise<HotelAmasDB> {
  return ensureDbFile();
}

export async function updateDb<T>(mutator: (db: HotelAmasDB) => Promise<T> | T): Promise<T> {
  const run = async () => {
    const db = await ensureDbFile();
    const result = await mutator(db);
    memoryFallback = structuredClone(db);
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      const tmpPath = `${DB_PATH}.tmp`;
      await fs.writeFile(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
      await fs.rename(tmpPath, DB_PATH);
    } catch {
      // Keep updated in-memory snapshot if filesystem write is unavailable
    }
    return result;
  };

  const next = writeQueue.then(run, run);
  writeQueue = next.catch(() => undefined);
  return next;
}
