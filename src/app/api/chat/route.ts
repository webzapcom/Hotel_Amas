import { NextResponse } from 'next/server';
import { readDb } from '@/lib/db';
import { generateConciergeReply, type ChatTurn } from '@/lib/ai-concierge';
import { checkRateLimit } from '@/lib/rate-limit';
import type { Currency, Locale } from '@/types/amas';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const rl = checkRateLimit(req, 'amas-ai-chat', 25, 5 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error:
          'Has enviado varias consultas seguidas. Espera un momento o solicita orientación desde la sección de contacto.',
      },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = (await req.json()) as {
      message?: string;
      history?: ChatTurn[];
      locale?: Locale;
      currency?: Currency;
    };

    const message = String(body.message ?? '').trim().slice(0, 600);
    if (!message) {
      return NextResponse.json({ error: 'Mensaje vacío.' }, { status: 400 });
    }

    const locale: Locale = body.locale === 'en' ? 'en' : 'es';
    const currency: Currency = body.currency === 'USD' ? 'USD' : 'COP';
    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];

    const db = await readDb();
    const result = await generateConciergeReply(history, message, db, locale, currency);
    return NextResponse.json(result);
  } catch (err) {
    console.error('Hotel Amas AI Chat error:', err);
    return NextResponse.json(
      { error: 'No fue posible procesar tu consulta en este momento.' },
      { status: 500 }
    );
  }
}
