export type Locale = 'es' | 'en';
export type Currency = 'COP' | 'USD';

export type PlanCategory =
  | 'retiro'
  | 'pasadia'
  | 'escapada'
  | 'combos'
  | 'grupos';

export type ActivityCategory =
  | 'aguas_contraste'
  | 'terapias'
  | 'masajes_facial'
  | 'movimiento_verde';

export interface BilingualText {
  es: string;
  en: string;
}

export interface Plan {
  id: string;
  slug: string;
  category: PlanCategory;
  badge: BilingualText;
  name: BilingualText;
  shortDesc: BilingualText;
  description: BilingualText;
  /** null = "Tarifa por definir" until configured by owner in /admin */
  priceCop: number | null;
  priceUnit: BilingualText;
  pricingMode: 'per_package' | 'per_person';
  defaultGuests: number;
  duration: BilingualText;
  schedule: BilingualText;
  cycles?: BilingualText[];
  inclusions: {
    es: string[];
    en: string[];
  };
  image: string;
  gallery: string[];
  featured: boolean;
  active: boolean;
}

export interface Activity {
  id: string;
  slug: string;
  category: ActivityCategory;
  name: BilingualText;
  shortDesc: BilingualText;
  description: BilingualText;
  /** null = "Tarifa por definir" until configured by owner in /admin */
  priceCop: number | null;
  priceUnit: BilingualText;
  capacityLabel: BilingualText;
  maxGuestsPerSlot: number;
  maxDailySlots?: number;
  duration: BilingualText;
  schedule: BilingualText;
  /** 0 = Sun .. 6 = Sat; undefined = operates across hotel schedule */
  allowedDays?: number[];
  timeSlots: string[];
  requiresMedicalScreening?: boolean;
  groupTierNote?: BilingualText;
  image: string;
  featured: boolean;
  active: boolean;
}

export interface RetreatDayItem {
  time: string;
  period: 'morning' | 'midday' | 'afternoon' | 'evening';
  title: BilingualText;
  detail?: BilingualText;
  /** Optional link to an Activity id in INITIAL_ACTIVITIES for instant preview modal */
  activityId?: string;
}

export interface RetreatDay {
  dayNumber: 1 | 2 | 3 | 4 | 5;
  title: BilingualText;
  theme: BilingualText;
  hoursNote?: BilingualText;
  intro: BilingualText;
  image: string;
  items: RetreatDayItem[];
  optionalNote?: BilingualText;
}

export type EventType = 'occasional' | 'recurring';
export type EventStatus = 'published' | 'draft' | 'sold_out';

export interface AmasEvent {
  id: string;
  type: EventType;
  status: EventStatus;
  title: BilingualText;
  subtitle: BilingualText;
  description: BilingualText;
  /** ISO YYYY-MM-DD for occasional events */
  eventDate?: string;
  /** 0 = Sunday .. 6 = Saturday for recurring events */
  recurrenceDayOfWeek?: number;
  recurrenceLabel: BilingualText;
  timeRange: BilingualText;
  duration: BilingualText;
  priceCop: number | null;
  priceUnit: BilingualText;
  capacity: number;
  spotsBooked: number;
  image: string;
  inclusions: {
    es: string[];
    en: string[];
  };
  createdAt: string;
}

export type DecorationTheme =
  | 'none'
  | 'christmas'
  | 'halloween'
  | 'valentine'
  | 'newyear'
  | 'mothersday'
  | 'event_night'
  | 'custom';

export interface SiteSettings {
  copPerUsd: number;
  decorationTheme: DecorationTheme;
  bannerEnabled: boolean;
  bannerText: BilingualText;
  customAccentHex: string;
  /** Editable from /admin once client confirms final phone/email/location */
  contactWhatsapp: string;
  contactEmail: string;
  contactLocation: BilingualText;
  contactHours: BilingualText;
  contactMapsUrl: string;
  googleSheetsWebhookUrl: string;
  blockedDates?: string[];
  lastSheetsSyncAt?: string;
  lastSheetsSyncStatus?: 'idle' | 'ok' | 'error';
}

export interface ReservationExtra {
  id: string;
  name: BilingualText;
  priceCop: number | null;
}

export type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'rescheduled'
  | 'cancelled';

export interface Reservation {
  id: string;
  code: string;
  createdAt: string;
  itemType: 'plan' | 'activity' | 'event';
  itemId: string;
  itemName: string;
  visitDate: string;
  cycleOrSlot: string;
  adults: number;
  children: number;
  extras: {
    id: string;
    name: string;
    priceCop: number | null;
  }[];
  basePriceCop: number | null;
  extrasTotalCop: number;
  totalCop: number | null;
  totalUsd: number | null;
  currencySelected: Currency;
  localeSelected: Locale;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  notes: string;
  acceptedPolicies: boolean;
  status: ReservationStatus;
  sheetsSynced: boolean;
  sheetsSyncMessage?: string;
}

export interface HotelAmasDB {
  settings: SiteSettings;
  plans: Plan[];
  activities: Activity[];
  events: AmasEvent[];
  reservations: Reservation[];
}
