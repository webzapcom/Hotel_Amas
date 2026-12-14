import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { readDb, updateDb } from '@/lib/db';
import type { AmasEvent } from '@/types/amas';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = await readDb();
  const authed = await isAdminAuthenticated();
  return NextResponse.json({
    events: authed ? db.events : db.events.filter((e) => e.status !== 'draft'),
  });
}

export async function POST(req: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<AmasEvent>;
    if (!body.title?.es) {
      return NextResponse.json({ error: 'El título en español es obligatorio.' }, { status: 400 });
    }

    const rawPrice = body.priceCop;
    const priceCop =
      typeof rawPrice === 'number' && Number.isFinite(rawPrice) && rawPrice > 0
        ? Math.round(rawPrice)
        : null;

    const created: AmasEvent = {
      id: `evt-${Date.now()}`,
      type: body.type === 'recurring' ? 'recurring' : 'occasional',
      status: body.status === 'draft' || body.status === 'sold_out' ? body.status : 'published',
      title: {
        es: body.title.es.trim(),
        en: (body.title.en || body.title.es).trim(),
      },
      subtitle: {
        es: (body.subtitle?.es || '').trim(),
        en: (body.subtitle?.en || body.subtitle?.es || '').trim(),
      },
      description: {
        es: (body.description?.es || '').trim(),
        en: (body.description?.en || body.description?.es || '').trim(),
      },
      eventDate: body.type === 'occasional' ? body.eventDate || '' : undefined,
      recurrenceDayOfWeek:
        body.type === 'recurring' ? Number(body.recurrenceDayOfWeek ?? 6) : undefined,
      recurrenceLabel: {
        es:
          (body.recurrenceLabel?.es || '').trim() ||
          (body.type === 'recurring' ? 'Evento recurrente' : 'Edición especial'),
        en:
          (body.recurrenceLabel?.en || '').trim() ||
          (body.type === 'recurring' ? 'Recurring event' : 'Special date'),
      },
      timeRange: {
        es: (body.timeRange?.es || 'Por confirmar').trim(),
        en: (body.timeRange?.en || body.timeRange?.es || 'TBA').trim(),
      },
      duration: {
        es: (body.duration?.es || '2–3 horas').trim(),
        en: (body.duration?.en || body.duration?.es || '2–3 hours').trim(),
      },
      priceCop,
      priceUnit: {
        es: (body.priceUnit?.es || '/ persona').trim(),
        en: (body.priceUnit?.en || '/ guest').trim(),
      },
      capacity: Math.max(1, Number(body.capacity) || 25),
      spotsBooked: Math.max(0, Number(body.spotsBooked) || 0),
      image: (body.image || '').trim() || '/images/amas/forest-walk-firepit.webp',
      inclusions: {
        es: Array.isArray(body.inclusions?.es) ? body.inclusions.es.filter(Boolean) : [],
        en: Array.isArray(body.inclusions?.en)
          ? body.inclusions.en.filter(Boolean)
          : Array.isArray(body.inclusions?.es)
          ? body.inclusions.es.filter(Boolean)
          : [],
      },
      createdAt: new Date().toISOString(),
    };

    await updateDb((db) => {
      db.events.unshift(created);
    });

    return NextResponse.json({ event: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Error creando evento.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<AmasEvent> & { id?: string };
    if (!body.id) {
      return NextResponse.json({ error: 'Missing event id' }, { status: 400 });
    }

    const updated = await updateDb((db) => {
      const idx = db.events.findIndex((e) => e.id === body.id);
      if (idx === -1) return null;
      const prev = db.events[idx];
      db.events[idx] = {
        ...prev,
        ...body,
        priceCop:
          body.priceCop === undefined
            ? prev.priceCop
            : typeof body.priceCop === 'number' && body.priceCop > 0
            ? Math.round(body.priceCop)
            : null,
        title: body.title ? { ...prev.title, ...body.title } : prev.title,
        subtitle: body.subtitle ? { ...prev.subtitle, ...body.subtitle } : prev.subtitle,
        description: body.description ? { ...prev.description, ...body.description } : prev.description,
        recurrenceLabel: body.recurrenceLabel
          ? { ...prev.recurrenceLabel, ...body.recurrenceLabel }
          : prev.recurrenceLabel,
        timeRange: body.timeRange ? { ...prev.timeRange, ...body.timeRange } : prev.timeRange,
        duration: body.duration ? { ...prev.duration, ...body.duration } : prev.duration,
        priceUnit: body.priceUnit ? { ...prev.priceUnit, ...body.priceUnit } : prev.priceUnit,
        inclusions: body.inclusions ? { ...prev.inclusions, ...body.inclusions } : prev.inclusions,
      };
      return db.events[idx];
    });

    if (!updated) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }
    return NextResponse.json({ event: updated });
  } catch {
    return NextResponse.json({ error: 'Error actualizando evento.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing event id' }, { status: 400 });
  }

  await updateDb((db) => {
    db.events = db.events.filter((e) => e.id !== id);
  });

  return NextResponse.json({ ok: true });
}
