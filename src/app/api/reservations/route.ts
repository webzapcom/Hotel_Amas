import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { readDb, updateDb } from '@/lib/db';
import { OPTIONAL_RETREAT_EXTRAS } from '@/data/seed';
import { convertCopToUsd } from '@/lib/format';
import { syncReservationToGoogleSheets } from '@/lib/sheets';
import { checkRateLimit } from '@/lib/rate-limit';
import type { Currency, Locale, Reservation, ReservationStatus } from '@/types/amas';

export const dynamic = 'force-dynamic';

function sanitizeText(val: unknown, maxLen = 200): string {
  return String(val ?? '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const db = await readDb();
  return NextResponse.json({
    reservations: db.reservations,
    settings: db.settings,
    plans: db.plans,
    activities: db.activities,
    events: db.events,
  });
}

export async function POST(req: Request) {
  const rl = checkRateLimit(req, 'amas-reservations-post', 8, 15 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error:
          'Has enviado demasiadas solicitudes en pocos minutos. Intenta más tarde o escríbenos por WhatsApp.',
      },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;

    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return NextResponse.json({ error: 'Solicitud rechazada.' }, { status: 400 });
    }

    const itemType: Reservation['itemType'] =
      body.itemType === 'activity' ? 'activity' : body.itemType === 'event' ? 'event' : 'plan';
    const itemId = sanitizeText(body.itemId, 80);
    const visitDate = sanitizeText(body.visitDate, 32);
    const cycleOrSlot = sanitizeText(body.cycleOrSlot, 100);
    const adults = Math.max(1, Math.min(120, Number(body.adults) || 1));
    const children = Math.max(0, Math.min(40, Number(body.children) || 0));
    const customerName = sanitizeText(body.customerName, 120);
    const customerPhone = sanitizeText(body.customerPhone, 40);
    const customerEmail = sanitizeText(body.customerEmail, 120);
    const notes = sanitizeText(body.notes, 500);
    const acceptedPolicies = Boolean(body.acceptedPolicies);
    const currencySelected: Currency = body.currencySelected === 'USD' ? 'USD' : 'COP';
    const localeSelected: Locale = body.localeSelected === 'en' ? 'en' : 'es';
    const extraIds = Array.isArray(body.extraIds) ? body.extraIds.map(String) : [];

    if (!itemId || !visitDate || !customerName || !customerPhone || !customerEmail) {
      return NextResponse.json(
        { error: 'Por favor completa todos los campos obligatorios.' },
        { status: 400 }
      );
    }

    if (!acceptedPolicies) {
      return NextResponse.json(
        { error: 'Debes aceptar las condiciones de programación y seguridad.' },
        { status: 400 }
      );
    }

    const dbSnapshot = await readDb();

    const blockedDates = dbSnapshot.settings.blockedDates || [];
    if (blockedDates.includes(visitDate)) {
      return NextResponse.json(
        {
          error:
            localeSelected === 'es'
              ? `La fecha ${visitDate} no tiene cupos disponibles. Elige otra fecha.`
              : `Date ${visitDate} is currently unavailable. Please choose another date.`,
        },
        { status: 409 }
      );
    }

    let itemName = '';
    let basePriceCop: number | null = null;
    const requestedGuests = adults + children;

    if (itemType === 'plan') {
      const plan = dbSnapshot.plans.find((p) => p.id === itemId && p.active);
      if (!plan) {
        return NextResponse.json({ error: 'Plan no encontrado.' }, { status: 404 });
      }
      itemName = plan.name[localeSelected];
      if (plan.priceCop !== null && plan.priceCop > 0) {
        basePriceCop =
          plan.pricingMode === 'per_person' ? plan.priceCop * requestedGuests : plan.priceCop;
      }
    } else if (itemType === 'activity') {
      const act = dbSnapshot.activities.find((a) => a.id === itemId && a.active);
      if (!act) {
        return NextResponse.json({ error: 'Actividad no encontrada.' }, { status: 404 });
      }
      if (requestedGuests > act.maxGuestsPerSlot) {
        return NextResponse.json(
          {
            error:
              localeSelected === 'es'
                ? `${act.name.es} tiene un cupo máximo de ${act.maxGuestsPerSlot} persona(s) por turno.`
                : `${act.name.en} has a maximum capacity of ${act.maxGuestsPerSlot} guest(s) per turn.`,
          },
          { status: 400 }
        );
      }
      if (Array.isArray(act.allowedDays) && /^\d{4}-\d{2}-\d{2}$/.test(visitDate)) {
        const dow = new Date(`${visitDate}T12:00:00`).getDay();
        if (!act.allowedDays.includes(dow)) {
          return NextResponse.json(
            {
              error:
                localeSelected === 'es'
                  ? `${act.name.es} opera exclusivamente en horario: ${act.schedule.es}.`
                  : `${act.name.en} operates exclusively during: ${act.schedule.en}.`,
            },
            { status: 400 }
          );
        }
      }
      itemName = act.name[localeSelected];
      if (act.priceCop !== null && act.priceCop > 0) {
        basePriceCop = act.priceCop * requestedGuests;
      }
    } else {
      const ev = dbSnapshot.events.find((e) => e.id === itemId && e.status === 'published');
      if (!ev) {
        return NextResponse.json({ error: 'Evento no disponible.' }, { status: 404 });
      }
      const remaining = ev.capacity - ev.spotsBooked;
      if (remaining < requestedGuests) {
        return NextResponse.json(
          { error: `Solo quedan ${Math.max(0, remaining)} cupos disponibles para este evento.` },
          { status: 409 }
        );
      }
      itemName = ev.title[localeSelected];
      if (ev.priceCop !== null && ev.priceCop > 0) {
        const perPerson =
          ev.priceUnit.es.toLowerCase().includes('persona') && !ev.priceUnit.es.includes('2');
        basePriceCop = perPerson ? ev.priceCop * requestedGuests : ev.priceCop;
      }
    }

    const chosenExtras = OPTIONAL_RETREAT_EXTRAS.filter((ex) => extraIds.includes(ex.id)).map((ex) => ({
      id: ex.id,
      name: ex.name[localeSelected],
      priceCop: ex.priceCop,
    }));
    const extrasTotalCop = chosenExtras.reduce((sum, e) => sum + (e.priceCop || 0), 0);

    const totalCop =
      basePriceCop !== null ? basePriceCop + extrasTotalCop : extrasTotalCop > 0 ? extrasTotalCop : null;
    const totalUsd =
      totalCop !== null ? convertCopToUsd(totalCop, dbSnapshot.settings.copPerUsd) : null;

    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const year = new Date().getFullYear();

    const newReservation: Reservation = {
      id: `res-${Date.now()}-${randomDigits}`,
      code: `HA-${year}-${randomDigits}`,
      createdAt: new Date().toISOString(),
      itemType,
      itemId,
      itemName,
      visitDate,
      cycleOrSlot: cycleOrSlot || 'Por confirmar',
      adults,
      children,
      extras: chosenExtras,
      basePriceCop,
      extrasTotalCop,
      totalCop,
      totalUsd,
      currencySelected,
      localeSelected,
      customerName,
      customerPhone,
      customerEmail,
      notes,
      acceptedPolicies,
      status: 'pending',
      sheetsSynced: false,
    };

    const sheetsResult = await syncReservationToGoogleSheets(newReservation, dbSnapshot.settings);
    newReservation.sheetsSynced = sheetsResult.synced;
    newReservation.sheetsSyncMessage = sheetsResult.message;

    await updateDb((db) => {
      db.reservations.unshift(newReservation);
      if (itemType === 'event') {
        const target = db.events.find((e) => e.id === itemId);
        if (target) {
          target.spotsBooked += requestedGuests;
          if (target.spotsBooked >= target.capacity) {
            target.status = 'sold_out';
          }
        }
      }
      if (sheetsResult.synced) {
        db.settings.lastSheetsSyncAt = new Date().toISOString();
        db.settings.lastSheetsSyncStatus = 'ok';
      }
    });

    return NextResponse.json({ reservation: newReservation }, { status: 201 });
  } catch (err) {
    console.error('Hotel Amas Reservation POST error:', err);
    return NextResponse.json({ error: 'Error procesando la solicitud.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      id?: string;
      status?: ReservationStatus;
      action?: 'resync_sheets';
    };

    if (!body.id) {
      return NextResponse.json({ error: 'Missing reservation id' }, { status: 400 });
    }

    if (body.action === 'resync_sheets') {
      const dbSnap = await readDb();
      const target = dbSnap.reservations.find((r) => r.id === body.id);
      if (!target) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 });
      }
      const syncResult = await syncReservationToGoogleSheets(target, dbSnap.settings);
      const updated = await updateDb((db) => {
        const r = db.reservations.find((x) => x.id === body.id);
        if (!r) return null;
        r.sheetsSynced = syncResult.synced;
        r.sheetsSyncMessage = syncResult.message;
        db.settings.lastSheetsSyncAt = new Date().toISOString();
        db.settings.lastSheetsSyncStatus = syncResult.synced ? 'ok' : 'error';
        return r;
      });
      return NextResponse.json({ reservation: updated, syncResult });
    }

    const validStatuses: ReservationStatus[] = ['pending', 'confirmed', 'rescheduled', 'cancelled'];
    if (!body.status || !validStatuses.includes(body.status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const outcome = await updateDb((db) => {
      const r = db.reservations.find((x) => x.id === body.id);
      if (!r) return { error: 'Not found', code: 404 as const };

      const prevStatus = r.status;
      const nextStatus = body.status!;
      const partySize = Math.max(1, (r.adults || 0) + (r.children || 0));

      if (r.itemType === 'event' && prevStatus !== nextStatus) {
        const ev = db.events.find((e) => e.id === r.itemId);
        if (ev) {
          if (prevStatus !== 'cancelled' && nextStatus === 'cancelled') {
            ev.spotsBooked = Math.max(0, ev.spotsBooked - partySize);
            if (ev.status === 'sold_out' && ev.spotsBooked < ev.capacity) {
              ev.status = 'published';
            }
          } else if (prevStatus === 'cancelled' && nextStatus !== 'cancelled') {
            const remaining = ev.capacity - ev.spotsBooked;
            if (remaining < partySize) {
              return {
                error: `No hay suficientes cupos libres (${Math.max(0, remaining)}) para reactivar esta reserva de ${partySize} personas.`,
                code: 409 as const,
              };
            }
            ev.spotsBooked += partySize;
            if (ev.spotsBooked >= ev.capacity) {
              ev.status = 'sold_out';
            }
          }
        }
      }

      r.status = nextStatus;
      return { reservation: r, events: db.events };
    });

    if ('error' in outcome) {
      return NextResponse.json({ error: outcome.error }, { status: outcome.code });
    }
    return NextResponse.json({
      reservation: outcome.reservation,
      events: outcome.events,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to update reservation' }, { status: 500 });
  }
}
