import type { AmasEvent, Currency, Locale } from '@/types/amas';

export function convertCopToUsd(cop: number, copPerUsd: number): number {
  const safeRate = copPerUsd > 0 ? copPerUsd : 4000;
  return Math.max(1, Math.round(cop / safeRate));
}

export function formatMoney(
  cop: number | null | undefined,
  currency: Currency,
  copPerUsd: number,
  locale: Locale = 'es'
): string {
  if (cop === null || cop === undefined || !Number.isFinite(cop) || cop <= 0) {
    return locale === 'en' ? 'Rate upon request' : 'Tarifa por definir';
  }
  if (currency === 'USD') {
    const usd = convertCopToUsd(cop, copPerUsd);
    return `$${usd.toLocaleString('en-US')} USD`;
  }
  return `$${Math.round(cop).toLocaleString('es-CO')} COP`;
}

export function formatShortCop(cop: number | null | undefined, locale: Locale = 'es'): string {
  if (cop === null || cop === undefined || !Number.isFinite(cop) || cop <= 0) {
    return locale === 'en' ? 'Upon request' : 'Por definir';
  }
  return `$${Math.round(cop).toLocaleString('es-CO')}`;
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const clean = (phoneDigits || '').replace(/[^0-9]/g, '');
  if (!clean) {
    return '/contacto';
  }
  return `https://api.whatsapp.com/send?phone=${clean}&text=${encodeURIComponent(message)}`;
}

export function getTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  return d.toISOString().slice(0, 10);
}

export function formatEventDisplayDate(event: AmasEvent, locale: Locale): string {
  if (event.type === 'recurring') {
    return event.recurrenceLabel[locale];
  }
  if (!event.eventDate) return event.recurrenceLabel[locale];
  const parsed = new Date(`${event.eventDate}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return event.eventDate;
  return parsed.toLocaleDateString(locale === 'es' ? 'es-CO' : 'en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
