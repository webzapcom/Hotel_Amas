import { NextResponse } from 'next/server';
import { readDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = await readDb();
  return NextResponse.json({
    settings: {
      copPerUsd: db.settings.copPerUsd,
      decorationTheme: db.settings.decorationTheme,
      bannerEnabled: db.settings.bannerEnabled,
      bannerText: db.settings.bannerText,
      customAccentHex: db.settings.customAccentHex,
      contactWhatsapp: db.settings.contactWhatsapp,
      contactEmail: db.settings.contactEmail,
      contactLocation: db.settings.contactLocation,
      contactHours: db.settings.contactHours,
      contactMapsUrl: db.settings.contactMapsUrl,
      blockedDates: db.settings.blockedDates || [],
    },
    plans: db.plans.filter((p) => p.active),
    activities: db.activities.filter((a) => a.active),
    events: db.events.filter((e) => e.status !== 'draft'),
  });
}
