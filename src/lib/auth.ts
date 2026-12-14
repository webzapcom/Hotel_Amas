import crypto from 'crypto';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE_NAME = 'amas_admin_session';

const FALLBACK_SECRET = 'hotel-amas-local-session-secret-change-me';
let warnedSecret = false;

function getSecret(): string {
  const envSecret = (process.env.ADMIN_SESSION_SECRET || '').trim();
  if (envSecret.length >= 16) return envSecret;
  if (process.env.NODE_ENV === 'production' && !warnedSecret) {
    warnedSecret = true;
    console.warn(
      '[Hotel Amas Security] ADMIN_SESSION_SECRET is missing or too short (<16 chars). Set a strong random secret in production.'
    );
  }
  return envSecret || FALLBACK_SECRET;
}

export function getAdminPassword(): string {
  const envPass = (process.env.ADMIN_PASSWORD || '').trim();
  return envPass || 'amas2026';
}

function sign(payload: string): string {
  return crypto.createHmac('sha256', getSecret()).update(payload).digest('hex');
}

export function createSessionToken(): string {
  const issuedAt = String(Date.now());
  const nonce = crypto.randomBytes(8).toString('hex');
  const body = `${issuedAt}.${nonce}`;
  const sig = sign(`admin:${body}`);
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');

  let issuedAt = '';
  let providedSig = '';
  let signInput = '';

  if (parts.length === 3) {
    [issuedAt, , providedSig] = parts;
    signInput = `admin:${parts[0]}.${parts[1]}`;
  } else if (parts.length === 2) {
    [issuedAt, providedSig] = parts;
    signInput = `admin:${parts[0]}`;
  } else {
    return false;
  }

  if (!issuedAt || !providedSig) return false;

  const ageMs = Date.now() - Number(issuedAt);
  if (!Number.isFinite(ageMs) || ageMs < 0 || ageMs > 7 * 24 * 60 * 60 * 1000) {
    return false;
  }

  const expectedSig = sign(signInput);
  const a = Buffer.from(providedSig, 'utf-8');
  const b = Buffer.from(expectedSig, 'utf-8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = getAdminPassword();
  const a = Buffer.from(candidate.trim(), 'utf-8');
  const b = Buffer.from(expected, 'utf-8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
