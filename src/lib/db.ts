import { promises as fs } from 'fs';
import path from 'path';
import { INITIAL_DB } from '@/data/seed';
import type { HotelAmasDB } from '@/types/amas';

const IS_VERCEL = process.env.VERCEL === '1';
const DATA_DIR = IS_VERCEL ? '/tmp/hotel-amas-data' : path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'hotel-amas-db.json');

const REDIS_KEY = 'hotel-amas:db:v1';

function getRedisConfig(): { url: string; token: string } | null {
  const url = (
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.STORAGE_KV_REST_API_URL ||
    process.env.STORAGE_REST_API_URL ||
    ''
  ).replace(/\/+$/, '');

  const token =
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.STORAGE_KV_REST_API_TOKEN ||
    process.env.STORAGE_REST_API_TOKEN ||
    '';

  if (!url || !token) return null;
  return { url, token };
}

let memoryFallback: HotelAmasDB | null = null;
let writeQueue: Promise<unknown> = Promise.resolve();

function hydrateDb(parsed: Partial<HotelAmasDB>): HotelAmasDB {
  const rawPlans =
    Array.isArray(parsed.plans) && parsed.plans.length > 0 ? parsed.plans : INITIAL_DB.plans;
  const plans = rawPlans.map((p) => {
    if (p.id === 'retiro-conexion-renueva' && p.name?.es === 'CONEXIÓN · RENUEVA') {
      return {
        ...p,
        name: INITIAL_DB.plans[0].name,
        badge: INITIAL_DB.plans[0].badge,
        shortDesc: INITIAL_DB.plans[0].shortDesc,
      };
    }
    return p;
  });

  const mergedSettings = { ...INITIAL_DB.settings, ...(parsed.settings ?? {}) };
  if (mergedSettings.contactHours?.es?.startsWith('Retiros 5D/4N')) {
    mergedSettings.contactHours = INITIAL_DB.settings.contactHours;
  }
  if (mergedSettings.bannerText?.es?.includes('Retiro CONEXIÓN')) {
    mergedSettings.bannerText = INITIAL_DB.settings.bannerText;
  }

  return {
    settings: mergedSettings,
    plans,
    activities:
      Array.isArray(parsed.activities) && parsed.activities.length > 0
        ? parsed.activities
        : INITIAL_DB.activities,
    events: Array.isArray(parsed.events) ? parsed.events : INITIAL_DB.events,
    reservations: Array.isArray(parsed.reservations) ? parsed.reservations : INITIAL_DB.reservations,
  };
}

async function redisGet(cfg: { url: string; token: string }): Promise<HotelAmasDB | null> {
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(['GET', REDIS_KEY]),
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Upstash Redis GET failed (${res.status})`);
  }
  const data = (await res.json()) as { result?: string | null };
  if (!data.result) return null;
  const parsed = typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
  return hydrateDb(parsed as Partial<HotelAmasDB>);
}

async function redisSet(cfg: { url: string; token: string }, db: HotelAmasDB): Promise<void> {
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(['SET', REDIS_KEY, JSON.stringify(db)]),
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Upstash Redis SET failed (${res.status})`);
  }
}

async function ensureDbFile(): Promise<HotelAmasDB> {
  const redis = getRedisConfig();
  if (redis) {
    try {
      const existing = await redisGet(redis);
      if (existing) {
        memoryFallback = existing;
        return existing;
      }
      const seed = structuredClone(INITIAL_DB);
      await redisSet(redis, seed);
      memoryFallback = seed;
      return structuredClone(seed);
    } catch (err) {
      console.error('Upstash Redis read fallback:', err);
      if (memoryFallback) return structuredClone(memoryFallback);
      return structuredClone(INITIAL_DB);
    }
  }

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

    const redis = getRedisConfig();
    if (redis) {
      await redisSet(redis, db);
      return result;
    }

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
