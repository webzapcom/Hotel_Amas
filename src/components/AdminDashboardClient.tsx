'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity as ActivityIcon,
  ArrowLeft,
  Ban,
  Calendar,
  Check,
  Coins,
  Copy,
  Download,
  ExternalLink,
  Flame,
  Flower2,
  Heart,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  Music,
  Palette,
  PartyPopper,
  Pencil,
  Plus,
  RefreshCw,
  Repeat,
  Save,
  Search,
  Sheet,
  Snowflake,
  CalendarDays,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { convertCopToUsd, formatMoney } from '@/lib/format';
import { GOOGLE_APPS_SCRIPT_TEMPLATE } from '@/lib/sheets';
import type {
  Activity,
  AmasEvent,
  DecorationTheme,
  EventStatus,
  EventType,
  Plan,
  Reservation,
  ReservationStatus,
  SiteSettings,
} from '@/types/amas';

type AdminTab =
  | 'overview'
  | 'reservations'
  | 'plans'
  | 'activities'
  | 'events'
  | 'decorations'
  | 'contact_sheets';

const EVENT_IMAGE_PRESETS = [
  { label: 'Santuario junto a la Represa', url: '/images/amas/hero-sanctuary-lake.webp' },
  { label: 'Termales & Flote', url: '/images/amas/thermal-hydro-float.webp' },
  { label: 'Contraste en Hielo & Sauna', url: '/images/amas/ice-contrast-therapy.webp' },
  { label: 'Jacuzzi con Infusión Herbal', url: '/images/amas/herbal-jacuzzi-ritual.webp' },
  { label: 'Pabellón Yoga & Baño de Sonido', url: '/images/amas/yoga-soundbath-pavilion.webp' },
  { label: 'Masaje & Terapia Holística', url: '/images/amas/holistic-massage-ceragem.webp' },
  { label: 'Alimentación Consciente & Kombucha', url: '/images/amas/conscious-dining-kombucha.webp' },
  { label: 'Caminata & Círculo de Fuego', url: '/images/amas/forest-walk-firepit.webp' },
];

const WEEKDAYS_ES = [
  { value: 0, label: 'Domingos' },
  { value: 1, label: 'Lunes' },
  { value: 2, label: 'Martes' },
  { value: 3, label: 'Miércoles' },
  { value: 4, label: 'Jueves' },
  { value: 5, label: 'Viernes' },
  { value: 6, label: 'Sábados' },
];

const DECORATION_CARDS: {
  id: DecorationTheme;
  name: string;
  desc: string;
  swatches: [string, string, string];
  previewBg: string;
  previewAccent: string;
  previewFrame: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'none',
    name: 'Estándar Basalto',
    desc: 'Paleta original de lujo sobrio: basalto volcánico, marfil mineral y latón cálido sin adornos.',
    swatches: ['#0C0C0B', '#D4A86A', '#F6F2EA'],
    previewBg: '#0C0C0B',
    previewAccent: '#D4A86A',
    previewFrame: 'rgba(212,168,106,0.35)',
    Icon: LayoutDashboard,
  },
  {
    id: 'christmas',
    name: 'Navidad Mágica',
    desc: 'Terciopelo pino, guirnalda superior, siluetas de pinos nevados abajo y nieve en bordes.',
    swatches: ['#06130D', '#B32634', '#E6C373'],
    previewBg: 'linear-gradient(135deg, #06130D 0%, #102B1F 100%)',
    previewAccent: '#B32634',
    previewFrame: '#E6C373',
    Icon: Snowflake,
  },
  {
    id: 'halloween',
    name: 'Halloween Nocturno',
    desc: 'Luna llena ámbar, telarañas asimétricas, arañas laterales, murciélagos altos y niebla.',
    swatches: ['#0B0713', '#E66E24', '#6C2A94'],
    previewBg: 'linear-gradient(135deg, #0B0713 0%, #231135 100%)',
    previewAccent: '#E66E24',
    previewFrame: '#FFA75E',
    Icon: Flame,
  },
  {
    id: 'valentine',
    name: 'San Valentín & Parejas',
    desc: 'Cintas verticales oro rosa, filigrana diagonal, luz cálida tipo vela y carga de corazón.',
    swatches: ['#16070D', '#C93862', '#F4B4C7'],
    previewBg: 'linear-gradient(135deg, #16070D 0%, #3A0E22 100%)',
    previewAccent: '#C93862',
    previewFrame: '#F4B4C7',
    Icon: Heart,
  },
  {
    id: 'newyear',
    name: 'Gala de Fin de Año',
    desc: 'Copas de brindis minimalistas, burbujas, confeti dorado, fuegos artificiales y carga 3-2-1.',
    swatches: ['#06070C', '#ECC669', '#FFF1C2'],
    previewBg: 'linear-gradient(135deg, #06070C 0%, #1C1810 100%)',
    previewAccent: '#ECC669',
    previewFrame: '#ECC669',
    Icon: PartyPopper,
  },
  {
    id: 'mothersday',
    name: 'Día de la Madre / Floral',
    desc: 'Enredaderas botánicas de eucalipto y peonías trepando por los costados y pétalos 3D.',
    swatches: ['#150D15', '#B94B72', '#F2B4C8'],
    previewBg: 'linear-gradient(135deg, #150D15 0%, #35162C 100%)',
    previewAccent: '#B94B72',
    previewFrame: '#F2B4C8',
    Icon: Flower2,
  },
  {
    id: 'event_night',
    name: 'Noche de Sonido & Fuego',
    desc: 'Bombillos Edison, reflectores laterales, ecualizador lounge y notas musicales.',
    swatches: ['#070915', '#F0B254', '#2FA894'],
    previewBg: 'linear-gradient(135deg, #070915 0%, #12292D 100%)',
    previewAccent: '#F0B254',
    previewFrame: '#2FA894',
    Icon: Music,
  },
  {
    id: 'custom',
    name: 'Evento Personalizado',
    desc: 'Corchetes de galería, aurora lateral y constelaciones en el color hexadecimal que escojas.',
    swatches: ['#0C0C0B', '#D4A86A', '#165246'],
    previewBg: 'linear-gradient(135deg, #0C0C0B 0%, #241F17 100%)',
    previewAccent: '#D4A86A',
    previewFrame: '#D4A86A',
    Icon: CalendarDays,
  },
];

const STATUS_BADGE: Record<ReservationStatus, string> = {
  pending: 'border-amber-300 bg-amber-50 text-amber-900',
  confirmed: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  rescheduled: 'border-sky-300 bg-sky-50 text-sky-900',
  cancelled: 'border-rose-300 bg-rose-50 text-rose-900',
};

const STATUS_DOT: Record<ReservationStatus, string> = {
  pending: 'bg-amber-500',
  confirmed: 'bg-emerald-600',
  rescheduled: 'bg-sky-600',
  cancelled: 'bg-rose-600',
};

const STATUS_LABEL: Record<ReservationStatus, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  rescheduled: 'Reprogramada',
  cancelled: 'Cancelada',
};

const INPUT_CLASS =
  'w-full rounded-lg border border-[#D8D1C5] bg-white px-3.5 py-2.5 text-sm text-[#151513] placeholder:text-[#8A8377] focus:border-[#165246] focus:outline-none focus:ring-2 focus:ring-[#165246]/15 transition-colors';

const PRIMARY_BTN =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-[#165246] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#103F36] active:scale-[0.98] disabled:opacity-50 transition-colors cursor-pointer';

const SECONDARY_BTN =
  'inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D8D1C5] bg-white px-3.5 py-2 text-xs font-medium text-[#2A2925] hover:border-[#946A28] hover:bg-[#FAF8F4] active:scale-[0.98] transition-colors cursor-pointer';

export function AdminDashboardClient({
  initialAuthenticated,
}: {
  initialAuthenticated: boolean;
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState('');

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [events, setEvents] = useState<AmasEvent[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);

  const [resSearch, setResSearch] = useState('');
  const [resStatusFilter, setResStatusFilter] = useState<'all' | ReservationStatus>('all');
  const [actCatFilter, setActCatFilter] = useState<'all' | Activity['category']>('all');

  // New / Edit Event state
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [evType, setEvType] = useState<EventType>('occasional');
  const [evTitleEs, setEvTitleEs] = useState('');
  const [evTitleEn, setEvTitleEn] = useState('');
  const [evSubtitleEs, setEvSubtitleEs] = useState('');
  const [evDescEs, setEvDescEs] = useState('');
  const [evDate, setEvDate] = useState('2026-12-27');
  const [evWeekday, setEvWeekday] = useState(6);
  const [evTimeRange, setEvTimeRange] = useState('5:30 p. m. – 8:30 p. m.');
  const [evPriceCopInput, setEvPriceCopInput] = useState('');
  const [evPriceUnit, setEvPriceUnit] = useState('/ persona');
  const [evCapacity, setEvCapacity] = useState(25);
  const [evImage, setEvImage] = useState(EVENT_IMAGE_PRESETS[0].url);
  const [evInclusionsRaw, setEvInclusionsRaw] = useState(
    'Inmersión en hielo guiada\nInfusión herbal\nCírculo de fuego'
  );
  const [creatingEvent, setCreatingEvent] = useState(false);

  // Future plan creation state
  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanCategory, setNewPlanCategory] = useState<Plan['category']>('pasadia');
  const [newPlanDuration, setNewPlanDuration] = useState('');
  const [newPlanSchedule, setNewPlanSchedule] = useState('');
  const [newPlanPriceStr, setNewPlanPriceStr] = useState('');
  const [newPlanDesc, setNewPlanDesc] = useState('');
  const [newPlanInclusions, setNewPlanInclusions] = useState('');
  const [creatingPlan, setCreatingPlan] = useState(false);

  // Settings & Contact form state
  const [newBlockedDate, setNewBlockedDate] = useState('');
  const [copPerUsdInput, setCopPerUsdInput] = useState(4000);
  const [contactWaInput, setContactWaInput] = useState('');
  const [contactEmailInput, setContactEmailInput] = useState('');
  const [contactLocEsInput, setContactLocEsInput] = useState('');
  const [contactLocEnInput, setContactLocEnInput] = useState('');
  const [contactHoursEsInput, setContactHoursEsInput] = useState('');
  const [contactHoursEnInput, setContactHoursEnInput] = useState('');
  const [contactMapsInput, setContactMapsInput] = useState('');
  const [sheetsUrlInput, setSheetsUrlInput] = useState('');
  const [bannerEnabled, setBannerEnabled] = useState(false);
  const [bannerEs, setBannerEs] = useState('');
  const [bannerEn, setBannerEn] = useState('');
  const [customAccent, setCustomAccent] = useState('#D4A86A');
  const [copiedScript, setCopiedScript] = useState(false);

  useEffect(() => {
    document.documentElement.removeAttribute('data-season');
    document.documentElement.style.backgroundColor = '#F6F4EF';
    return () => {
      document.documentElement.style.removeProperty('background-color');
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3400);
  };

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await fetch('/api/reservations', { cache: 'no-store' });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as {
        reservations: Reservation[];
        settings: SiteSettings;
        plans: Plan[];
        activities: Activity[];
        events: AmasEvent[];
      };
      setReservations(data.reservations);
      setSettings(data.settings);
      setPlans(data.plans);
      setActivities(data.activities || []);
      setEvents(data.events);

      setCopPerUsdInput(data.settings.copPerUsd);
      setContactWaInput(data.settings.contactWhatsapp || '');
      setContactEmailInput(data.settings.contactEmail || '');
      setContactLocEsInput(data.settings.contactLocation?.es || '');
      setContactLocEnInput(data.settings.contactLocation?.en || '');
      setContactHoursEsInput(data.settings.contactHours?.es || '');
      setContactHoursEnInput(data.settings.contactHours?.en || '');
      setContactMapsInput(data.settings.contactMapsUrl || '');
      setSheetsUrlInput(data.settings.googleSheetsWebhookUrl || '');
      setBannerEnabled(data.settings.bannerEnabled);
      setBannerEs(data.settings.bannerText?.es || '');
      setBannerEn(data.settings.bannerText?.en || '');
      setCustomAccent(data.settings.customAccentHex || '#D4A86A');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) loadAll();
  }, [authenticated, loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setAuthError(data.error || 'Contraseña incorrecta.');
        return;
      }
      setAuthenticated(true);
      setPassword('');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    setAuthenticated(false);
  };

  const updateReservationStatus = async (id: string, status: ReservationStatus) => {
    const res = await fetch('/api/reservations', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    const data = (await res.json()) as {
      reservation?: Reservation;
      events?: AmasEvent[];
      error?: string;
    };
    if (!res.ok) {
      showToast(data.error || 'No se pudo actualizar el estado');
      return;
    }
    setReservations((prev) =>
      prev.map((r) => (r.id === id ? data.reservation || { ...r, status } : r))
    );
    if (Array.isArray(data.events)) {
      setEvents(data.events);
    }
    showToast(
      status === 'cancelled'
        ? 'Reserva cancelada · Cupos liberados automáticamente'
        : 'Estado de reserva actualizado'
    );
  };

  const resyncReservationSheets = async (id: string) => {
    const res = await fetch('/api/reservations', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action: 'resync_sheets' }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        reservation: Reservation;
        syncResult: { synced: boolean; message: string };
      };
      setReservations((prev) => prev.map((r) => (r.id === id ? data.reservation : r)));
      showToast(data.syncResult.message);
    }
  };

  const exportReservationsCsv = () => {
    const headers = [
      'Código',
      'Fecha Registro',
      'Tipo',
      'Experiencia',
      'Fecha Visita',
      'Ciclo / Horario',
      'Adultos',
      'Niños',
      'Extras',
      'Total COP',
      'Total USD',
      'Cliente',
      'WhatsApp',
      'Correo',
      'Notas',
      'Estado',
    ];
    const rows = reservations.map((r) => [
      r.code,
      r.createdAt,
      r.itemType,
      r.itemName,
      r.visitDate,
      r.cycleOrSlot,
      r.adults,
      r.children,
      r.extras.map((e) => e.name).join(' | '),
      r.totalCop !== null ? r.totalCop : 'Por definir',
      r.totalUsd !== null ? r.totalUsd : 'Upon request',
      r.customerName,
      r.customerPhone,
      r.customerEmail,
      (r.notes || '').replace(/\n/g, ' '),
      r.status,
    ]);
    const csv = [headers, ...rows]
      .map((line) => line.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reservas-hotel-amas-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV descargado (listo para Google Sheets)');
  };

  const resetEventForm = () => {
    setEditingEventId(null);
    setEvType('occasional');
    setEvTitleEs('');
    setEvTitleEn('');
    setEvSubtitleEs('');
    setEvDescEs('');
    setEvDate('2026-12-27');
    setEvWeekday(6);
    setEvTimeRange('5:30 p. m. – 8:30 p. m.');
    setEvPriceCopInput('');
    setEvPriceUnit('/ persona');
    setEvCapacity(25);
    setEvImage(EVENT_IMAGE_PRESETS[0].url);
    setEvInclusionsRaw('Inmersión en hielo guiada\nInfusión herbal\nCírculo de fuego');
  };

  const startEditEvent = (ev: AmasEvent) => {
    setEditingEventId(ev.id);
    setEvType(ev.type);
    setEvTitleEs(ev.title.es);
    setEvTitleEn(ev.title.en);
    setEvSubtitleEs(ev.subtitle.es);
    setEvDescEs(ev.description.es);
    setEvDate(ev.eventDate || '2026-12-27');
    setEvWeekday(ev.recurrenceDayOfWeek ?? 6);
    setEvTimeRange(ev.timeRange.es);
    setEvPriceCopInput(ev.priceCop ? String(ev.priceCop) : '');
    setEvPriceUnit(ev.priceUnit.es);
    setEvCapacity(ev.capacity);
    setEvImage(ev.image);
    setEvInclusionsRaw((ev.inclusions.es || []).join('\n'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUploadEventPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json()) as { url?: string; sizeKb?: number; error?: string };
      if (!res.ok || !data.url) {
        showToast(data.error || 'Error subiendo imagen');
        return;
      }
      setEvImage(data.url);
      showToast(`Imagen optimizada y subida (${data.sizeKb} KB WebP)`);
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleCreateOrUpdateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitleEs.trim()) return;
    setCreatingEvent(true);
    try {
      const weekdayLabel = WEEKDAYS_ES.find((w) => w.value === evWeekday)?.label || 'Sábados';
      const inclusions = evInclusionsRaw
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean);
      const parsedPrice = Number(evPriceCopInput);
      const priceCop = evPriceCopInput.trim() && parsedPrice > 0 ? Math.round(parsedPrice) : null;

      const payload = {
        ...(editingEventId ? { id: editingEventId } : { status: 'published' as EventStatus }),
        type: evType,
        title: { es: evTitleEs.trim(), en: (evTitleEn || evTitleEs).trim() },
        subtitle: { es: evSubtitleEs.trim(), en: evSubtitleEs.trim() },
        description: { es: evDescEs.trim(), en: evDescEs.trim() },
        eventDate: evType === 'occasional' ? evDate : undefined,
        recurrenceDayOfWeek: evType === 'recurring' ? evWeekday : undefined,
        recurrenceLabel: {
          es: evType === 'recurring' ? `Todos los ${weekdayLabel.toLowerCase()}` : 'Edición especial',
          en: evType === 'recurring' ? 'Weekly recurring' : 'Special date',
        },
        timeRange: { es: evTimeRange, en: evTimeRange },
        duration: { es: evTimeRange, en: evTimeRange },
        priceCop,
        priceUnit: {
          es: evPriceUnit,
          en: evPriceUnit.includes('2') ? '/ 2 guests' : '/ guest',
        },
        capacity: Number(evCapacity) || 25,
        image: evImage,
        inclusions: { es: inclusions, en: inclusions },
      };

      const res = await fetch('/api/events', {
        method: editingEventId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = (await res.json()) as { event: AmasEvent };
        if (editingEventId) {
          setEvents((prev) => prev.map((item) => (item.id === editingEventId ? data.event : item)));
          showToast('Evento actualizado en la web en vivo');
        } else {
          setEvents((prev) => [data.event, ...prev]);
          showToast('Evento publicado en la web en vivo');
        }
        resetEventForm();
      }
    } finally {
      setCreatingEvent(false);
    }
  };

  const updateEventStatus = async (id: string, status: EventStatus) => {
    const res = await fetch('/api/events', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      showToast('Estado del evento actualizado');
    }
  };

  const deleteEvent = async (id: string) => {
    const res = await fetch(`/api/events?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      setEvents((prev) => prev.filter((e) => e.id !== id));
      showToast('Evento eliminado');
    }
  };

  const saveSettings = async (patch: Partial<SiteSettings>, message = 'Configuración guardada') => {
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: patch }),
    });
    if (res.ok) {
      const data = (await res.json()) as { settings: SiteSettings };
      setSettings(data.settings);
      showToast(message);
    }
  };

  const savePlanUpdate = async (
    id: string,
    planPatch: {
      priceCop?: number | null;
      active?: boolean;
      featured?: boolean;
      nameEs?: string;
      durationEs?: string;
      scheduleEs?: string;
      shortDescEs?: string;
    }
  ) => {
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planUpdate: { id, ...planPatch } }),
    });
    if (res.ok) {
      const data = (await res.json()) as { plans: Plan[] };
      setPlans(data.plans);
      showToast('Plan actualizado en la web y en el Concierge IA');
    }
  };

  const saveActivityUpdate = async (
    id: string,
    activityPatch: {
      priceCop?: number | null;
      active?: boolean;
      featured?: boolean;
      capacityLabelEs?: string;
      maxGuestsPerSlot?: number;
      durationEs?: string;
      scheduleEs?: string;
    }
  ) => {
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activityUpdate: { id, ...activityPatch } }),
    });
    if (res.ok) {
      const data = (await res.json()) as { activities: Activity[] };
      setActivities(data.activities);
      showToast('Actividad actualizada en la web y en el Concierge IA');
    }
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlanName.trim()) return;
    setCreatingPlan(true);
    try {
      const parsedPrice = Number(newPlanPriceStr);
      const priceCop = newPlanPriceStr.trim() && parsedPrice > 0 ? Math.round(parsedPrice) : null;
      const inclusionsEs = newPlanInclusions
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planCreate: {
            nameEs: newPlanName.trim(),
            category: newPlanCategory,
            durationEs: newPlanDuration.trim() || 'Por definir',
            scheduleEs: newPlanSchedule.trim() || 'Según programación',
            shortDescEs: newPlanDesc.trim(),
            priceCop,
            inclusionsEs,
          },
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { plans: Plan[] };
        setPlans(data.plans);
        setNewPlanName('');
        setNewPlanDuration('');
        setNewPlanSchedule('');
        setNewPlanPriceStr('');
        setNewPlanDesc('');
        setNewPlanInclusions('');
        showToast('Nuevo plan publicado en la web');
      }
    } finally {
      setCreatingPlan(false);
    }
  };

  const deleteCustomPlan = async (id: string) => {
    if (id === 'retiro-conexion-renueva') return;
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planDeleteId: id }),
    });
    if (res.ok) {
      const data = (await res.json()) as { plans: Plan[] };
      setPlans(data.plans);
      showToast('Plan eliminado');
    }
  };

  const addBlockedDate = async () => {
    if (!newBlockedDate) return;
    const current = settings?.blockedDates || [];
    if (current.includes(newBlockedDate)) return;
    await saveSettings(
      { blockedDates: [...current, newBlockedDate].sort() },
      `Fecha ${newBlockedDate} bloqueada`
    );
    setNewBlockedDate('');
  };

  const removeBlockedDate = async (dateToRemove: string) => {
    const current = settings?.blockedDates || [];
    await saveSettings(
      { blockedDates: current.filter((d) => d !== dateToRemove) },
      `Fecha ${dateToRemove} habilitada`
    );
  };

  const filteredReservations = useMemo(() => {
    return reservations.filter((r) => {
      if (resStatusFilter !== 'all' && r.status !== resStatusFilter) return false;
      if (!resSearch.trim()) return true;
      const q = resSearch.toLowerCase();
      return (
        r.code.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.itemName.toLowerCase().includes(q) ||
        r.customerPhone.toLowerCase().includes(q)
      );
    });
  }, [reservations, resSearch, resStatusFilter]);

  const filteredActivities = useMemo(() => {
    if (actCatFilter === 'all') return activities;
    return activities.filter((a) => a.category === actCatFilter);
  }, [activities, actCatFilter]);

  const kpis = useMemo(() => {
    const total = reservations.length;
    const pending = reservations.filter((r) => r.status === 'pending').length;
    const pricedActivities = activities.filter((a) => a.priceCop !== null && a.priceCop > 0).length;
    const activeEventsCount = events.filter((e) => e.status === 'published').length;
    return { total, pending, pricedActivities, activeEventsCount };
  }, [reservations, activities, events]);

  /* ==========================================================================
     CLEAN LIGHT-MODE LOGIN SCREEN
     ========================================================================== */
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#F6F4EF] text-[#151513] lg:grid lg:grid-cols-12">
        <div className="flex min-h-screen flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6">
          <div className="mx-auto w-full max-w-md rounded-xl border border-[#E4DDD0] bg-white p-8 sm:p-10">
            <div className="flex items-center justify-between border-b border-[#EFECE5] pb-5">
              <div className="flex items-center gap-2.5">
                <svg width="22" height="22" viewBox="0 0 28 28" fill="none" className="text-[#946A28]">
                  <path d="M14 4L24 23H4L14 4Z" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M9.5 16.5H18.5" stroke="#165246" strokeWidth="1.2" />
                </svg>
                <span className="font-serif-editorial text-xl tracking-[0.05em] text-[#151513]">
                  HOTEL AMAS
                </span>
              </div>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534A] hover:text-[#165246]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Ver web</span>
              </Link>
            </div>

            <div className="mt-7">
              <h1 className="font-serif-editorial text-3xl text-[#151513]">
                Panel de Administración
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#57534A]">
                Define tarifas de los planes y las 22 actividades, gestiona reservas, publica
                eventos, configura contacto/ubicación y conecta Google Sheets.
              </p>
            </div>

            <form onSubmit={handleLogin} className="mt-7 space-y-4">
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#2A2925]">
                  <Lock className="h-3.5 w-3.5 text-[#946A28]" />
                  Contraseña de acceso
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingresa la contraseña"
                  className={INPUT_CLASS}
                />
              </label>

              {authError && (
                <p className="rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-900">
                  {authError}
                </p>
              )}

              <button type="submit" disabled={authLoading} className={`${PRIMARY_BTN} w-full py-3`}>
                {authLoading ? 'Verificando acceso...' : 'Ingresar al Panel'}
              </button>

              <p className="pt-2 text-center text-xs text-[#706A5E]">
                Clave inicial:{' '}
                <code className="rounded bg-[#EFECE5] px-1.5 py-0.5 font-mono text-[#151513]">
                  amas2026
                </code>
              </p>
            </form>
          </div>
        </div>

        <div className="relative hidden lg:col-span-6 lg:block">
          <img
            src="/images/amas/hero-sanctuary-lake.webp"
            alt="Hotel Amas Santuario"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0B]/80 via-[#0C0C0B]/20 to-transparent" />
          <div className="absolute bottom-12 left-12 right-12 text-[#F6F2EA]">
            <p className="font-serif-editorial text-3xl leading-snug">
              Control integral de Hotel Amas desde una consola clara y rápida.
            </p>
            <p className="mt-2 text-sm text-[#F6F2EA]/80">
              Retiro CONEXIÓN · RENUEVA (5D/4N), 22 Actividades Individuales, Reservas y Google Sheets.
            </p>
          </div>
        </div>
      </div>
    );
  }

  /* ==========================================================================
     HIGH-UTILITY LIGHT-MODE ADMIN CONSOLE
     ========================================================================== */
  const activeDecorationMeta = DECORATION_CARDS.find((d) => d.id === settings?.decorationTheme);

  const navItems: {
    id: AdminTab;
    label: string;
    badge?: number;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: 'Resumen', Icon: LayoutDashboard },
    { id: 'reservations', label: 'Reservas', badge: kpis.pending || undefined, Icon: Calendar },
    { id: 'plans', label: 'Experiencia y Planes', badge: plans.length, Icon: Coins },
    { id: 'activities', label: 'Actividades', badge: activities.length, Icon: ActivityIcon },
    { id: 'events', label: 'Eventos', badge: events.length || undefined, Icon: CalendarDays },
    { id: 'decorations', label: 'Decoraciones', Icon: Palette },
    { id: 'contact_sheets', label: 'Contacto & Sheets', Icon: Sheet },
  ];

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#151513]">
      <header className="sticky top-0 z-40 border-b border-[#E4DDD0] bg-white">
        <div className="mx-auto flex h-16 max-w-[1480px] items-center justify-between gap-4 px-4 sm:px-8">
          <div className="flex items-center gap-3.5">
            <Link href="/" className="flex items-center gap-2.5 text-[#151513]">
              <svg width="22" height="22" viewBox="0 0 28 28" fill="none" className="text-[#946A28]">
                <path d="M14 4L24 23H4L14 4Z" stroke="currentColor" strokeWidth="1.5" />
                <path d="M9.5 16.5H18.5" stroke="#165246" strokeWidth="1.2" />
              </svg>
              <span className="font-serif-editorial text-xl tracking-[0.05em]">HOTEL AMAS</span>
            </Link>
            <span className="hidden rounded-md bg-[#EFECE5] px-2.5 py-1 text-xs font-medium text-[#57534A] sm:inline-block">
              Administrador
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button type="button" onClick={loadAll} className={SECONDARY_BTN}>
              <RefreshCw className={`h-3.5 w-3.5 text-[#165246] ${loadingData ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Actualizar</span>
            </button>

            <Link href="/" target="_blank" className={`${PRIMARY_BTN} py-2 text-xs`}>
              <span>Ver sitio en vivo</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DDD0] bg-white px-3 py-2 text-xs font-medium text-[#57534A] hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800 cursor-pointer"
              title="Cerrar sesión"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-lg border border-[#165246] bg-[#165246] px-4 py-3 text-xs font-medium text-white shadow-lg"
        >
          <Check className="h-4 w-4 text-[#E6C373]" />
          <span>{toast}</span>
        </div>
      )}

      <div className="mx-auto flex max-w-[1480px] flex-col lg:flex-row">
        <aside className="hidden w-64 shrink-0 border-r border-[#E4DDD0] bg-[#EFECE5]/70 p-5 lg:block lg:min-h-[calc(100vh-4rem)]">
          <nav className="space-y-1" aria-label="Menú principal de administración">
            {navItems.map(({ id, label, badge, Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#165246] font-medium text-white'
                      : 'text-[#3A3832] hover:bg-white hover:text-[#151513]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`h-4 w-4 ${active ? 'text-[#E6C373]' : 'text-[#706A5E]'}`} />
                    <span>{label}</span>
                  </span>
                  {badge !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums-strict ${
                        active ? 'bg-white/20 text-white' : 'bg-[#E4DDD0] text-[#2A2925]'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-8 rounded-lg border border-[#E4DDD0] bg-white p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#706A5E]">
              Decoración Activa
            </p>
            <div className="mt-2 flex items-center gap-2.5">
              <span
                className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                style={{ backgroundColor: activeDecorationMeta?.previewAccent || '#D4A86A' }}
              />
              <span className="text-sm font-semibold text-[#151513]">
                {activeDecorationMeta?.name || 'Estándar Basalto'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setTab('decorations')}
              className="mt-3 text-xs font-medium text-[#165246] hover:underline cursor-pointer"
            >
              Cambiar temporada →
            </button>
          </div>
        </aside>

        {/* Mobile Horizontal Tabs */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-[#E4DDD0] bg-white px-4 py-2.5 lg:hidden">
          {navItems.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium cursor-pointer ${
                  active ? 'bg-[#165246] text-white' : 'bg-[#F6F4EF] text-[#3A3832]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <main className="min-w-0 flex-1 px-4 py-7 sm:px-8 lg:px-10 lg:py-9">
          {/* ==============================================================
              TAB 1: OVERVIEW
             ============================================================== */}
          {tab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-serif-editorial text-3xl text-[#151513]">
                  Resumen Operativo · Hotel Amas
                </h1>
                <p className="mt-1 text-sm text-[#57534A]">
                  Todo cambio guardado aquí (tarifas, actividades, eventos o contacto) se refleja al
                  instante en la web y en el Concierge IA.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-[#E4DDD0] bg-white p-5">
                  <p className="text-xs font-medium text-[#57534A]">Solicitudes de Reserva</p>
                  <p className="mt-2 text-3xl font-semibold text-[#151513] tabular-nums-strict">
                    {kpis.total}
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-amber-800">
                    {kpis.pending} pendientes por confirmar
                  </p>
                </div>

                <div className="rounded-xl border border-[#E4DDD0] bg-white p-5">
                  <p className="text-xs font-medium text-[#57534A]">Tarifas Definidas</p>
                  <p className="mt-2 text-2xl font-semibold text-[#151513] tabular-nums-strict">
                    {kpis.pricedActivities} / {activities.length}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('activities')}
                    className="mt-1.5 text-xs font-medium text-[#165246] hover:underline cursor-pointer"
                  >
                    Asignar precios individuales →
                  </button>
                </div>

                <div className="rounded-xl border border-[#E4DDD0] bg-white p-5">
                  <p className="text-xs font-medium text-[#57534A]">Eventos Publicados</p>
                  <p className="mt-2 text-3xl font-semibold text-[#151513] tabular-nums-strict">
                    {kpis.activeEventsCount}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('events')}
                    className="mt-1.5 text-xs font-medium text-[#165246] hover:underline cursor-pointer"
                  >
                    Gestionar eventos →
                  </button>
                </div>

                <div className="rounded-xl border border-[#E4DDD0] bg-white p-5">
                  <p className="text-xs font-medium text-[#57534A]">Datos de Contacto</p>
                  <p className="mt-2 truncate text-sm font-semibold text-[#151513]">
                    {settings?.contactWhatsapp ? `+${settings.contactWhatsapp}` : 'Por configurar'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('contact_sheets')}
                    className="mt-2 text-xs font-medium text-[#165246] hover:underline cursor-pointer"
                  >
                    Configurar WhatsApp & Sheets →
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[#E4DDD0] bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE5] px-6 py-4">
                  <h2 className="text-base font-semibold text-[#151513]">
                    Últimas Solicitudes Recibidas
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('reservations')}
                    className="text-xs font-semibold text-[#165246] hover:underline cursor-pointer"
                  >
                    Ver todas ({reservations.length}) →
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#EFECE5] bg-[#FAF8F4] text-xs font-semibold text-[#57534A]">
                        <th className="px-6 py-3">Código</th>
                        <th className="px-4 py-3">Cliente</th>
                        <th className="px-4 py-3">Experiencia / Actividad</th>
                        <th className="px-4 py-3">Fecha</th>
                        <th className="px-4 py-3">Tarifa</th>
                        <th className="px-6 py-3">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFECE5]">
                      {reservations.slice(0, 8).map((r) => (
                        <tr key={r.id} className="hover:bg-[#FAF8F4]">
                          <td className="px-6 py-3.5 font-mono text-xs font-semibold text-[#946A28]">
                            {r.code}
                          </td>
                          <td className="px-4 py-3.5 font-medium text-[#151513]">
                            {r.customerName}
                          </td>
                          <td className="px-4 py-3.5 text-[#3A3832]">{r.itemName}</td>
                          <td className="px-4 py-3.5 tabular-nums-strict text-[#57534A]">
                            {r.visitDate}
                          </td>
                          <td className="px-4 py-3.5 font-semibold tabular-nums-strict text-[#151513]">
                            {formatMoney(r.totalCop, 'COP', settings?.copPerUsd || 4000, 'es')}
                          </td>
                          <td className="px-6 py-3.5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[r.status]}`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[r.status]}`} />
                              {STATUS_LABEL[r.status]}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {reservations.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-6 py-10 text-center text-sm text-[#57534A]">
                            Aún no hay solicitudes registradas. Aparecerán aquí automáticamente en
                            cuanto un huésped reserve.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==============================================================
              TAB 2: RESERVATIONS + BLOCKED DATES
             ============================================================== */}
          {tab === 'reservations' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-serif-editorial text-3xl text-[#151513]">
                    Gestión de Reservas
                  </h1>
                  <p className="mt-1 text-sm text-[#57534A]">
                    Administra estados, libera cupos automáticamente al cancelar o exporta CSV para
                    Google Sheets.
                  </p>
                </div>

                <button type="button" onClick={exportReservationsCsv} className={PRIMARY_BTN}>
                  <Download className="h-4 w-4" />
                  <span>Exportar CSV (Google Sheets)</span>
                </button>
              </div>

              <div className="rounded-xl border border-[#E4DDD0] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="flex items-center gap-2 text-sm font-semibold text-[#151513]">
                      <Ban className="h-4 w-4 text-rose-700" />
                      <span>Fechas bloqueadas o sin cupos</span>
                    </h2>
                    <p className="mt-0.5 text-xs text-[#57534A]">
                      Las fechas agregadas aquí quedan bloqueadas de inmediato en el formulario web.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="date"
                      value={newBlockedDate}
                      onChange={(e) => setNewBlockedDate(e.target.value)}
                      className="rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-xs font-medium text-[#151513]"
                    />
                    <button
                      type="button"
                      onClick={addBlockedDate}
                      disabled={!newBlockedDate}
                      className="rounded-lg bg-[#151513] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#2F2D28] disabled:opacity-40 cursor-pointer"
                    >
                      Bloquear fecha
                    </button>
                  </div>
                </div>
                {(settings?.blockedDates || []).length > 0 && (
                  <div className="mt-3.5 flex flex-wrap gap-2 border-t border-[#EFECE5] pt-3">
                    {(settings?.blockedDates || []).map((d) => (
                      <span
                        key={d}
                        className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-900 tabular-nums-strict"
                      >
                        {d}
                        <button
                          type="button"
                          onClick={() => removeBlockedDate(d)}
                          className="rounded-full p-0.5 hover:bg-rose-200 cursor-pointer"
                          aria-label={`Habilitar ${d}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-[260px] flex-1 sm:max-w-sm">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#706A5E]" />
                  <input
                    type="search"
                    value={resSearch}
                    onChange={(e) => setResSearch(e.target.value)}
                    placeholder="Buscar código, cliente, actividad o WhatsApp..."
                    className={`${INPUT_CLASS} pl-10`}
                  />
                </div>
                <select
                  value={resStatusFilter}
                  onChange={(e) => setResStatusFilter(e.target.value as 'all' | ReservationStatus)}
                  className="rounded-lg border border-[#D8D1C5] bg-white px-3.5 py-2.5 text-sm font-medium text-[#151513] focus:border-[#165246] focus:outline-none"
                >
                  <option value="all">Todos los estados</option>
                  <option value="pending">Pendientes</option>
                  <option value="confirmed">Confirmadas</option>
                  <option value="rescheduled">Reprogramadas</option>
                  <option value="cancelled">Canceladas</option>
                </select>
              </div>

              <div className="divide-y divide-[#EFECE5] rounded-xl border border-[#E4DDD0] bg-white">
                {filteredReservations.map((r) => (
                  <div key={r.id} className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#946A28]">
                            {r.code}
                          </span>
                          <span className="rounded bg-[#EFECE5] px-2 py-0.5 text-[11px] font-semibold uppercase text-[#3A3832]">
                            {r.itemType === 'activity'
                              ? 'Actividad'
                              : r.itemType === 'event'
                              ? 'Evento'
                              : 'Retiro / Plan'}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                              r.sheetsSynced
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                                : 'border-amber-300 bg-amber-50 text-amber-900'
                            }`}
                          >
                            {r.sheetsSynced ? '✓ En Google Sheets' : 'Sheets pendiente'}
                          </span>
                        </div>
                        <h3 className="mt-2 text-lg font-semibold text-[#151513]">{r.itemName}</h3>
                        <p className="mt-1 text-sm text-[#3A3832]">
                          <strong className="font-semibold text-[#151513]">{r.customerName}</strong>{' '}
                          · {r.customerPhone} · {r.customerEmail}
                        </p>
                        <p className="mt-1 text-xs text-[#57534A]">
                          Fecha: <strong className="font-semibold text-[#151513]">{r.visitDate}</strong>{' '}
                          ({r.cycleOrSlot}) · {r.adults} adultos
                          {r.children > 0 ? `, ${r.children} niños` : ''}
                        </p>
                        {r.extras.length > 0 && (
                          <p className="mt-1.5 text-xs font-medium text-[#165246]">
                            Opcionales: {r.extras.map((e) => e.name).join(', ')}
                          </p>
                        )}
                        {r.notes && (
                          <p className="mt-2 rounded-md bg-[#FAF8F4] px-3 py-2 text-xs text-[#3A3832]">
                            <strong className="text-[#151513]">Nota:</strong> {r.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-3">
                        <div className="text-right">
                          <p className="text-xl font-semibold text-[#151513] tabular-nums-strict">
                            {formatMoney(r.totalCop, 'COP', settings?.copPerUsd || 4000, 'es')}
                          </p>
                          <p className="text-xs text-[#57534A] tabular-nums-strict">
                            {r.totalUsd !== null ? `≈ $${r.totalUsd} USD` : 'Cotización / Pre-reserva'} ·{' '}
                            {r.localeSelected.toUpperCase()}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={r.status}
                            onChange={(e) =>
                              updateReservationStatus(r.id, e.target.value as ReservationStatus)
                            }
                            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${STATUS_BADGE[r.status]}`}
                          >
                            <option value="pending">Pendiente</option>
                            <option value="confirmed">Confirmada</option>
                            <option value="rescheduled">Reprogramada</option>
                            <option value="cancelled">Cancelada</option>
                          </select>

                          <a
                            href={`https://api.whatsapp.com/send?phone=${r.customerPhone.replace(/[^0-9]/g, '')}&text=${encodeURIComponent(
                              `Hola ${r.customerName}, te escribimos de Hotel Amas respecto a tu solicitud ${r.code} (${r.itemName}) para el ${r.visitDate}.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#165246] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#103F36]"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>WhatsApp</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => resyncReservationSheets(r.id)}
                            className={SECONDARY_BTN}
                          >
                            <Sheet className="h-3.5 w-3.5 text-[#165246]" />
                            <span>Sync Sheets</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {filteredReservations.length === 0 && (
                  <p className="p-10 text-center text-sm text-[#57534A]">
                    No se encontraron reservas con ese filtro.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* ==============================================================
              TAB 3: PLANS & RETREATS
             ============================================================== */}
          {tab === 'plans' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif-editorial text-3xl text-[#151513]">
                  Experiencia y Planes ({plans.length})
                </h1>
                <p className="mt-1 text-sm text-[#57534A]">
                  Deja el precio en blanco o en `0` para mostrar{' '}
                  <strong>&ldquo;Tarifa por definir&rdquo;</strong>, o escribe el valor en COP cuando
                  estén listos.
                </p>
              </div>

              <div className="rounded-xl border border-[#E4DDD0] bg-white divide-y divide-[#EFECE5] px-6">
                {plans.map((p) => (
                  <PlanRowEditor
                    key={p.id}
                    plan={p}
                    copPerUsd={settings?.copPerUsd || 4000}
                    onSave={(patch) => savePlanUpdate(p.id, patch)}
                    onDelete={
                      p.id !== 'retiro-conexion-renueva' ? () => deleteCustomPlan(p.id) : undefined
                    }
                  />
                ))}
              </div>

              {/* Form to publish future smaller plans when defined */}
              <form
                onSubmit={handleCreatePlan}
                className="rounded-xl border border-[#E4DDD0] bg-white p-6 space-y-4"
              >
                <div>
                  <h2 className="flex items-center gap-2 text-base font-semibold text-[#151513]">
                    <Plus className="h-4 w-4 text-[#165246]" />
                    <span>Agregar nuevo plan futuro</span>
                  </h2>
                  <p className="mt-1 text-xs text-[#57534A]">
                    Cuando definas pasadías, escapadas cortas o combos, publícalos aquí y aparecerán
                    automáticamente en la sección Planes y en el Concierge IA.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="block sm:col-span-2">
                    <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                      Nombre del plan *
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="Ej. Pasadía Bienestar & Termales"
                      value={newPlanName}
                      onChange={(e) => setNewPlanName(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                      Categoría
                    </span>
                    <select
                      value={newPlanCategory}
                      onChange={(e) => setNewPlanCategory(e.target.value as Plan['category'])}
                      className={INPUT_CLASS}
                    >
                      <option value="pasadia">Pasadía</option>
                      <option value="escapada">Escapada corta</option>
                      <option value="combos">Combo</option>
                      <option value="grupos">Grupos</option>
                      <option value="retiro">Experiencia 5D</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                      Tarifa COP (opcional)
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={10000}
                      placeholder="Vacío = Por definir"
                      value={newPlanPriceStr}
                      onChange={(e) => setNewPlanPriceStr(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                      Duración
                    </span>
                    <input
                      type="text"
                      placeholder="Ej. 1 día o 2D / 1N"
                      value={newPlanDuration}
                      onChange={(e) => setNewPlanDuration(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                      Horario / Disponibilidad
                    </span>
                    <input
                      type="text"
                      placeholder="Ej. Sábados y Domingos"
                      value={newPlanSchedule}
                      onChange={(e) => setNewPlanSchedule(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                      Descripción corta
                    </span>
                    <input
                      type="text"
                      placeholder="Resumen real del plan..."
                      value={newPlanDesc}
                      onChange={(e) => setNewPlanDesc(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block sm:col-span-2 lg:col-span-4">
                    <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                      Qué incluye (una línea por ítem)
                    </span>
                    <textarea
                      rows={3}
                      placeholder={'Acceso a piscinas termales\nAlmuerzo consciente'}
                      value={newPlanInclusions}
                      onChange={(e) => setNewPlanInclusions(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>
                </div>

                <button type="submit" disabled={creatingPlan} className={PRIMARY_BTN}>
                  {creatingPlan ? 'Publicando...' : 'Publicar nuevo plan'}
                </button>
              </form>
            </div>
          )}

          {/* ==============================================================
              TAB 4: 22 STANDALONE ACTIVITIES
             ============================================================== */}
          {tab === 'activities' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-serif-editorial text-3xl text-[#151513]">
                    Actividades Individuales ({activities.length})
                  </h1>
                  <p className="mt-1 text-sm text-[#57534A]">
                    Asigna precio en COP (o déjalo vacío como &ldquo;Por definir&rdquo;), edita cupos
                    por turno o activa/oculta cada actividad.
                  </p>
                </div>
                <select
                  value={actCatFilter}
                  onChange={(e) => setActCatFilter(e.target.value as 'all' | Activity['category'])}
                  className="rounded-lg border border-[#D8D1C5] bg-white px-3.5 py-2 text-xs font-semibold text-[#151513]"
                >
                  <option value="all">Todas las categorías ({activities.length})</option>
                  <option value="aguas_contraste">Aguas & Contraste</option>
                  <option value="terapias">Terapias & Equipos</option>
                  <option value="masajes_facial">Masajes & Facial</option>
                  <option value="movimiento_verde">Movimiento & Zonas Verdes</option>
                </select>
              </div>

              <div className="rounded-xl border border-[#E4DDD0] bg-white divide-y divide-[#EFECE5] px-6">
                {filteredActivities.map((act) => (
                  <ActivityRowEditor
                    key={act.id}
                    activity={act}
                    copPerUsd={settings?.copPerUsd || 4000}
                    onSave={(patch) => saveActivityUpdate(act.id, patch)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* ==============================================================
              TAB 5: EVENTS MANAGER (CREATE / EDIT / PHOTO UPLOAD)
             ============================================================== */}
          {tab === 'events' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif-editorial text-3xl text-[#151513]">
                  Agenda de Eventos
                </h1>
                <p className="mt-1 text-sm text-[#57534A]">
                  Publica o edita sesiones grupales ocasionales o recurrentes con foto real optimizada.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form
                  onSubmit={handleCreateOrUpdateEvent}
                  className="h-fit space-y-4 rounded-xl border border-[#E4DDD0] bg-white p-6 lg:col-span-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 text-base font-semibold text-[#151513]">
                      {editingEventId ? (
                        <Pencil className="h-4 w-4 text-[#946A28]" />
                      ) : (
                        <Plus className="h-4 w-4 text-[#165246]" />
                      )}
                      <span>{editingEventId ? 'Editar Evento' : 'Publicar Nuevo Evento'}</span>
                    </h2>
                    {editingEventId && (
                      <button
                        type="button"
                        onClick={resetEventForm}
                        className="text-xs font-medium text-rose-700 hover:underline cursor-pointer"
                      >
                        Cancelar edición
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#EFECE5] p-1">
                    <button
                      type="button"
                      onClick={() => setEvType('occasional')}
                      className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        evType === 'occasional'
                          ? 'bg-white text-[#151513] shadow-xs'
                          : 'text-[#57534A]'
                      }`}
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      Ocasional
                    </button>
                    <button
                      type="button"
                      onClick={() => setEvType('recurring')}
                      className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        evType === 'recurring'
                          ? 'bg-white text-[#151513] shadow-xs'
                          : 'text-[#57534A]'
                      }`}
                    >
                      <Repeat className="h-3.5 w-3.5" />
                      Recurrente
                    </button>
                  </div>

                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                      Título (Español) *
                    </span>
                    <input
                      type="text"
                      required
                      value={evTitleEs}
                      onChange={(e) => setEvTitleEs(e.target.value)}
                      placeholder="Ej. Taller Grupal Inmersión en Hielo"
                      className={INPUT_CLASS}
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-[#57534A]">
                      Title (English — opcional)
                    </span>
                    <input
                      type="text"
                      value={evTitleEn}
                      onChange={(e) => setEvTitleEn(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    {evType === 'occasional' ? (
                      <label className="block">
                        <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                          Fecha del evento
                        </span>
                        <input
                          type="date"
                          value={evDate}
                          onChange={(e) => setEvDate(e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </label>
                    ) : (
                      <label className="block">
                        <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                          Se repite cada
                        </span>
                        <select
                          value={evWeekday}
                          onChange={(e) => setEvWeekday(Number(e.target.value))}
                          className={INPUT_CLASS}
                        >
                          {WEEKDAYS_ES.map((w) => (
                            <option key={w.value} value={w.value}>
                              Todos los {w.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}

                    <label className="block">
                      <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                        Horario
                      </span>
                      <input
                        type="text"
                        value={evTimeRange}
                        onChange={(e) => setEvTimeRange(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <label className="block">
                      <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                        Precio COP (opcional)
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={5000}
                        placeholder="Por definir"
                        value={evPriceCopInput}
                        onChange={(e) => setEvPriceCopInput(e.target.value)}
                        className={`${INPUT_CLASS} tabular-nums-strict`}
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                        Unidad
                      </span>
                      <select
                        value={evPriceUnit}
                        onChange={(e) => setEvPriceUnit(e.target.value)}
                        className={INPUT_CLASS}
                      >
                        <option value="/ persona">/ persona</option>
                        <option value="/ 2 personas">/ 2 personas</option>
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                        Cupos
                      </span>
                      <input
                        type="number"
                        min={1}
                        value={evCapacity}
                        onChange={(e) => setEvCapacity(Number(e.target.value))}
                        className={`${INPUT_CLASS} tabular-nums-strict`}
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                      Descripción (Español)
                    </span>
                    <textarea
                      rows={2}
                      value={evDescEs}
                      onChange={(e) => setEvDescEs(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                      Qué incluye (una línea por ítem)
                    </span>
                    <textarea
                      rows={3}
                      value={evInclusionsRaw}
                      onChange={(e) => setEvInclusionsRaw(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>

                  <div className="space-y-2.5">
                    <span className="block text-xs font-semibold text-[#2A2925]">
                      Fotografía de portada
                    </span>
                    <div className="flex items-center gap-3">
                      <img
                        src={evImage}
                        alt="Vista previa evento"
                        className="h-14 w-20 shrink-0 rounded-lg border border-[#E4DDD0] object-cover"
                      />
                      <div className="min-w-0 flex-1 space-y-2">
                        <label className="inline-flex items-center gap-2 rounded-lg border border-[#165246] bg-[#EFF7F5] px-3 py-1.5 text-xs font-semibold text-[#165246] hover:bg-[#165246] hover:text-white transition-colors cursor-pointer">
                          <Upload className="h-3.5 w-3.5" />
                          <span>
                            {uploadingPhoto
                              ? 'Optimizando WebP...'
                              : 'Subir foto desde mi equipo'}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif"
                            onChange={handleUploadEventPhoto}
                            disabled={uploadingPhoto}
                            className="hidden"
                          />
                        </label>
                        <select
                          value={
                            EVENT_IMAGE_PRESETS.some((p) => p.url === evImage) ? evImage : 'custom'
                          }
                          onChange={(e) => {
                            if (e.target.value !== 'custom') setEvImage(e.target.value);
                          }}
                          className="w-full rounded-lg border border-[#D8D1C5] bg-white px-2.5 py-1.5 text-xs text-[#2A2925]"
                        >
                          {!EVENT_IMAGE_PRESETS.some((p) => p.url === evImage) && (
                            <option value="custom">Foto subida personalizada</option>
                          )}
                          {EVENT_IMAGE_PRESETS.map((p) => (
                            <option key={p.url} value={p.url}>
                              Preset: {p.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={creatingEvent || uploadingPhoto}
                    className={`${PRIMARY_BTN} w-full py-3`}
                  >
                    {creatingEvent
                      ? 'Guardando...'
                      : editingEventId
                      ? 'Guardar Cambios del Evento'
                      : 'Publicar Evento en Vivo'}
                  </button>
                </form>

                <div className="space-y-4 lg:col-span-7">
                  <div className="rounded-xl border border-[#E4DDD0] bg-white">
                    <div className="border-b border-[#EFECE5] px-6 py-4">
                      <h2 className="text-base font-semibold text-[#151513]">
                        Eventos Publicados ({events.length})
                      </h2>
                    </div>
                    <div className="divide-y divide-[#EFECE5]">
                      {events.map((ev) => (
                        <div
                          key={ev.id}
                          className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                        >
                          <img
                            src={ev.image}
                            alt={ev.title.es}
                            className="h-24 w-full shrink-0 rounded-lg object-cover sm:w-32"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="rounded bg-[#EFECE5] px-2 py-0.5 font-semibold text-[#946A28]">
                                {ev.type === 'recurring'
                                  ? ev.recurrenceLabel.es
                                  : ev.eventDate || 'Ocasional'}
                              </span>
                              <span className="text-[#57534A] tabular-nums-strict">
                                Cupos: {ev.spotsBooked}/{ev.capacity}
                              </span>
                            </div>
                            <h3 className="mt-1.5 text-base font-semibold text-[#151513]">
                              {ev.title.es}
                            </h3>
                            <p className="mt-0.5 text-sm font-semibold text-[#165246] tabular-nums-strict">
                              {formatMoney(ev.priceCop, 'COP', settings?.copPerUsd || 4000, 'es')}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEditEvent(ev)}
                              className="rounded-lg border border-[#D8D1C5] bg-white p-2 text-[#2A2925] hover:border-[#946A28] hover:text-[#946A28] cursor-pointer"
                              aria-label="Editar evento"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <select
                              value={ev.status}
                              onChange={(e) =>
                                updateEventStatus(ev.id, e.target.value as EventStatus)
                              }
                              className="rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-xs font-medium text-[#151513]"
                            >
                              <option value="published">Publicado</option>
                              <option value="draft">Borrador</option>
                              <option value="sold_out">Agotado</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => deleteEvent(ev.id)}
                              className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-100 cursor-pointer"
                              aria-label="Eliminar evento"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==============================================================
              TAB 6: SEASONAL DECORATIONS
             ============================================================== */}
          {tab === 'decorations' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-serif-editorial text-3xl text-[#151513]">
                    Decoraciones y Ambientación de la Web
                  </h1>
                  <p className="mt-1 max-w-2xl text-sm text-[#57534A]">
                    Activa cualquier temporada en un clic: cambia la paleta, la carga animada inicial
                    y las animaciones laterales de toda la web.
                  </p>
                </div>

                <Link href="/" target="_blank" className={PRIMARY_BTN}>
                  <span>Ver web con decoración</span>
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {DECORATION_CARDS.map((card) => {
                  const isActive = settings?.decorationTheme === card.id;
                  const Icon = card.Icon;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() =>
                        saveSettings(
                          { decorationTheme: card.id },
                          `Ambiente "${card.name}" activado`
                        )
                      }
                      className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#165246] bg-[#EFF7F5] ring-2 ring-[#165246]/25'
                          : 'border-[#E4DDD0] bg-white hover:border-[#946A28]'
                      }`}
                    >
                      <div>
                        <div
                          className="relative flex h-24 w-full flex-col items-center justify-center overflow-hidden rounded-lg p-3"
                          style={{ background: card.previewBg }}
                        >
                          <div
                            className="pointer-events-none absolute inset-2 border"
                            style={{ borderColor: card.previewFrame }}
                          />
                          <Icon className="h-5 w-5 text-white" />
                          <span
                            className="mt-2 rounded px-2 py-0.5 text-[10px] font-semibold text-white"
                            style={{
                              backgroundColor: card.previewAccent,
                              color:
                                card.id === 'newyear' || card.id === 'halloween'
                                  ? '#0C0C0B'
                                  : '#FFFFFF',
                            }}
                          >
                            Reservar
                          </span>
                          {isActive && (
                            <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                              <Check className="h-2.5 w-2.5" />
                              Activa
                            </span>
                          )}
                        </div>

                        <h3 className="mt-3.5 text-base font-semibold text-[#151513]">
                          {card.name}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#57534A]">{card.desc}</p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#EFECE5] pt-3">
                        <div className="flex items-center gap-1.5">
                          {card.swatches.map((hex) => (
                            <span
                              key={hex}
                              className="h-4 w-4 rounded-full border border-black/15"
                              style={{ backgroundColor: hex }}
                              title={hex}
                            />
                          ))}
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            isActive ? 'text-[#165246]' : 'text-[#706A5E]'
                          }`}
                        >
                          {isActive ? 'En vivo' : 'Activar'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-[#E4DDD0] bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <label className="flex items-center gap-2.5 text-sm font-semibold text-[#151513] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bannerEnabled}
                      onChange={(e) => setBannerEnabled(e.target.checked)}
                      className="h-4 w-4 rounded accent-[#165246]"
                    />
                    Mostrar cintillo superior personalizado (ES / EN)
                  </label>
                  <label className="flex items-center gap-2.5 text-xs font-semibold text-[#3A3832]">
                    <span>Color personalizado:</span>
                    <input
                      type="color"
                      value={customAccent}
                      onChange={(e) => setCustomAccent(e.target.value)}
                      className="h-8 w-12 cursor-pointer rounded border border-[#D8D1C5] bg-white p-0.5"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={bannerEs}
                    onChange={(e) => setBannerEs(e.target.value)}
                    placeholder="Texto cintillo en Español..."
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={bannerEn}
                    onChange={(e) => setBannerEn(e.target.value)}
                    placeholder="Top banner text in English..."
                    className={INPUT_CLASS}
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    saveSettings(
                      {
                        bannerEnabled,
                        bannerText: { es: bannerEs, en: bannerEn },
                        customAccentHex: customAccent,
                      },
                      'Cintillo y color personalizado guardados'
                    )
                  }
                  className={PRIMARY_BTN}
                >
                  <Save className="h-4 w-4" />
                  <span>Guardar cintillo y color</span>
                </button>
              </div>
            </div>
          )}

          {/* ==============================================================
              TAB 7: CONTACT, CURRENCY & GOOGLE SHEETS
             ============================================================== */}
          {tab === 'contact_sheets' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif-editorial text-3xl text-[#151513]">
                  Contacto, Moneda y Google Sheets
                </h1>
                <p className="mt-1 max-w-2xl text-sm text-[#57534A]">
                  Completa aquí el WhatsApp oficial, correo, dirección real, tasa USD y conecta tu
                  hoja de cálculo de Google Sheets.
                </p>
              </div>

              <div className="rounded-xl border border-[#E4DDD0] bg-white p-6 space-y-5">
                <h2 className="text-base font-semibold text-[#151513]">
                  Datos de Hotel Amas y Tasa USD
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                      WhatsApp Oficial (solo dígitos con código país)
                    </span>
                    <input
                      type="text"
                      value={contactWaInput}
                      onChange={(e) => setContactWaInput(e.target.value)}
                      placeholder="Ej. 573001234567"
                      className={`${INPUT_CLASS} tabular-nums-strict`}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                      Correo Electrónico
                    </span>
                    <input
                      type="email"
                      value={contactEmailInput}
                      onChange={(e) => setContactEmailInput(e.target.value)}
                      placeholder="reservas@hotelamas.com"
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                      1 USD en COP
                    </span>
                    <input
                      type="number"
                      value={copPerUsdInput}
                      onChange={(e) => setCopPerUsdInput(Number(e.target.value))}
                      className={`${INPUT_CLASS} tabular-nums-strict font-medium`}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                      Ubicación / Dirección (Español)
                    </span>
                    <input
                      type="text"
                      value={contactLocEsInput}
                      onChange={(e) => setContactLocEsInput(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                      Location / Address (English)
                    </span>
                    <input
                      type="text"
                      value={contactLocEnInput}
                      onChange={(e) => setContactLocEnInput(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                      Horarios (Español)
                    </span>
                    <input
                      type="text"
                      value={contactHoursEsInput}
                      onChange={(e) => setContactHoursEsInput(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-[#2A2925]">
                      Link Google Maps (opcional)
                    </span>
                    <input
                      type="url"
                      value={contactMapsInput}
                      onChange={(e) => setContactMapsInput(e.target.value)}
                      placeholder="https://maps.google.com/..."
                      className={INPUT_CLASS}
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    saveSettings(
                      {
                        copPerUsd: copPerUsdInput,
                        contactWhatsapp: contactWaInput,
                        contactEmail: contactEmailInput,
                        contactLocation: { es: contactLocEsInput, en: contactLocEnInput },
                        contactHours: { es: contactHoursEsInput, en: contactHoursEnInput },
                        contactMapsUrl: contactMapsInput,
                      },
                      'Datos de contacto y tasa USD guardados'
                    )
                  }
                  className={PRIMARY_BTN}
                >
                  <Save className="h-4 w-4" />
                  <span>Guardar contacto y moneda</span>
                </button>
              </div>

              <div className="rounded-xl border border-[#E4DDD0] bg-white p-6 space-y-5">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#2A2925]">
                    URL del Webhook (Google Apps Script Web App)
                  </label>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                      type="url"
                      value={sheetsUrlInput}
                      onChange={(e) => setSheetsUrlInput(e.target.value)}
                      placeholder="https://script.google.com/macros/s/.../exec"
                      className={`${INPUT_CLASS} flex-1`}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        saveSettings(
                          { googleSheetsWebhookUrl: sheetsUrlInput },
                          'URL de Google Sheets guardada'
                        )
                      }
                      className={PRIMARY_BTN}
                    >
                      <Save className="h-4 w-4" />
                      <span>Guardar Sheets</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-lg border border-[#E4DDD0] bg-[#FAF8F4] p-4">
                  <div className="flex items-center justify-between gap-2 pb-3">
                    <span className="text-xs font-semibold text-[#2A2925]">
                      Plantilla Apps Script lista para Google Sheets (Hotel Amas)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(GOOGLE_APPS_SCRIPT_TEMPLATE);
                        setCopiedScript(true);
                        setTimeout(() => setCopiedScript(false), 2000);
                      }}
                      className={SECONDARY_BTN}
                    >
                      {copiedScript ? (
                        <Check className="h-3.5 w-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedScript ? 'Copiado' : 'Copiar script'}</span>
                    </button>
                  </div>
                  <pre className="max-h-72 overflow-auto rounded-md border border-[#E4DDD0] bg-white p-3.5 font-mono text-xs leading-relaxed text-[#2A2925]">
                    <code>{GOOGLE_APPS_SCRIPT_TEMPLATE}</code>
                  </pre>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function PlanRowEditor({
  plan,
  copPerUsd,
  onSave,
  onDelete,
}: {
  plan: Plan;
  copPerUsd: number;
  onSave: (patch: {
    priceCop?: number | null;
    active?: boolean;
    featured?: boolean;
    nameEs?: string;
    durationEs?: string;
    scheduleEs?: string;
    shortDescEs?: string;
  }) => void;
  onDelete?: () => void;
}) {
  const [priceStr, setPriceStr] = useState(plan.priceCop ? String(plan.priceCop) : '');
  const [active, setActive] = useState(plan.active);
  const [featured, setFeatured] = useState(plan.featured);
  const [expanded, setExpanded] = useState(false);
  const [nameEs, setNameEs] = useState(plan.name.es);
  const [durationEs, setDurationEs] = useState(plan.duration.es);
  const [scheduleEs, setScheduleEs] = useState(plan.schedule.es);
  const [shortDescEs, setShortDescEs] = useState(plan.shortDesc.es);

  const numPrice = Number(priceStr);
  const effectiveCop = priceStr.trim() && numPrice > 0 ? Math.round(numPrice) : null;

  return (
    <div className="py-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-[220px]">
          <p className="text-sm font-semibold text-[#151513]">{nameEs}</p>
          <p className="mt-0.5 text-xs text-[#57534A] tabular-nums-strict">
            {plan.category} · {durationEs} ·{' '}
            {effectiveCop ? `≈ $${convertCopToUsd(effectiveCop, copPerUsd)} USD` : 'Tarifa por definir'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="number"
            min={0}
            step={10000}
            placeholder="COP (por definir)"
            value={priceStr}
            onChange={(e) => setPriceStr(e.target.value)}
            className="w-36 rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm font-semibold text-[#151513] tabular-nums-strict focus:border-[#165246] focus:outline-none"
          />
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3A3832] cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 rounded accent-[#165246]"
            />
            Destacado
          </label>
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3A3832] cursor-pointer">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="h-4 w-4 rounded accent-[#165246]"
            />
            Visible
          </label>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-xs font-medium text-[#3A3832] hover:border-[#946A28] cursor-pointer"
          >
            {expanded ? 'Ocultar textos' : 'Editar textos'}
          </button>
          <button
            type="button"
            onClick={() =>
              onSave({
                priceCop: effectiveCop,
                active,
                featured,
                nameEs,
                durationEs,
                scheduleEs,
                shortDescEs,
              })
            }
            className="rounded-lg border border-[#165246] bg-[#EFF7F5] px-3.5 py-1.5 text-xs font-semibold text-[#165246] hover:bg-[#165246] hover:text-white transition-colors cursor-pointer"
          >
            Guardar
          </button>
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              aria-label="Eliminar plan"
              className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {expanded && (
        <div className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-[#EFECE5] bg-[#FAF8F4] p-4 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-[#57534A]">Nombre</span>
            <input
              type="text"
              value={nameEs}
              onChange={(e) => setNameEs(e.target.value)}
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-[#57534A]">Duración</span>
            <input
              type="text"
              value={durationEs}
              onChange={(e) => setDurationEs(e.target.value)}
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-[#57534A]">Horario / Ciclos</span>
            <input
              type="text"
              value={scheduleEs}
              onChange={(e) => setScheduleEs(e.target.value)}
              className={INPUT_CLASS}
            />
          </label>
          <label className="block sm:col-span-3">
            <span className="mb-1 block text-[11px] font-semibold text-[#57534A]">
              Descripción corta
            </span>
            <input
              type="text"
              value={shortDescEs}
              onChange={(e) => setShortDescEs(e.target.value)}
              className={INPUT_CLASS}
            />
          </label>
        </div>
      )}
    </div>
  );
}

function ActivityRowEditor({
  activity,
  copPerUsd,
  onSave,
}: {
  activity: Activity;
  copPerUsd: number;
  onSave: (patch: {
    priceCop?: number | null;
    active?: boolean;
    featured?: boolean;
    capacityLabelEs?: string;
    maxGuestsPerSlot?: number;
    durationEs?: string;
    scheduleEs?: string;
  }) => void;
}) {
  const [priceStr, setPriceStr] = useState(activity.priceCop ? String(activity.priceCop) : '');
  const [active, setActive] = useState(activity.active);
  const [featured, setFeatured] = useState(activity.featured);
  const [expanded, setExpanded] = useState(false);
  const [capacityLabelEs, setCapacityLabelEs] = useState(activity.capacityLabel.es);
  const [maxGuestsPerSlot, setMaxGuestsPerSlot] = useState(activity.maxGuestsPerSlot);
  const [durationEs, setDurationEs] = useState(activity.duration.es);
  const [scheduleEs, setScheduleEs] = useState(activity.schedule.es);

  const numPrice = Number(priceStr);
  const effectiveCop = priceStr.trim() && numPrice > 0 ? Math.round(numPrice) : null;

  return (
    <div className="py-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-[240px] flex-1">
          <p className="text-sm font-semibold text-[#151513]">{activity.name.es}</p>
          <p className="mt-0.5 text-xs text-[#57534A] tabular-nums-strict">
            {capacityLabelEs} · {durationEs} ·{' '}
            {effectiveCop ? `≈ $${convertCopToUsd(effectiveCop, copPerUsd)} USD` : 'Tarifa por definir'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="number"
            min={0}
            step={5000}
            placeholder="COP (por definir)"
            value={priceStr}
            onChange={(e) => setPriceStr(e.target.value)}
            className="w-36 rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-sm font-semibold text-[#151513] tabular-nums-strict focus:border-[#165246] focus:outline-none"
          />
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3A3832] cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 rounded accent-[#165246]"
            />
            Inicio
          </label>
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3A3832] cursor-pointer">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="h-4 w-4 rounded accent-[#165246]"
            />
            Activa
          </label>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="rounded-lg border border-[#D8D1C5] bg-white px-3 py-1.5 text-xs font-medium text-[#3A3832] hover:border-[#946A28] cursor-pointer"
          >
            {expanded ? 'Ocultar detalles' : 'Cupo y horario'}
          </button>
          <button
            type="button"
            onClick={() =>
              onSave({
                priceCop: effectiveCop,
                active,
                featured,
                capacityLabelEs,
                maxGuestsPerSlot,
                durationEs,
                scheduleEs,
              })
            }
            className="rounded-lg border border-[#165246] bg-[#EFF7F5] px-3.5 py-1.5 text-xs font-semibold text-[#165246] hover:bg-[#165246] hover:text-white transition-colors cursor-pointer"
          >
            Guardar
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-[#EFECE5] bg-[#FAF8F4] p-4 sm:grid-cols-4">
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-[#57534A]">
              Etiqueta de cupo
            </span>
            <input
              type="text"
              value={capacityLabelEs}
              onChange={(e) => setCapacityLabelEs(e.target.value)}
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-[#57534A]">
              Máx. personas / turno
            </span>
            <input
              type="number"
              min={1}
              value={maxGuestsPerSlot}
              onChange={(e) => setMaxGuestsPerSlot(Number(e.target.value))}
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-[#57534A]">Duración</span>
            <input
              type="text"
              value={durationEs}
              onChange={(e) => setDurationEs(e.target.value)}
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-[#57534A]">Horario</span>
            <input
              type="text"
              value={scheduleEs}
              onChange={(e) => setScheduleEs(e.target.value)}
              className={INPUT_CLASS}
            />
          </label>
        </div>
      )}
    </div>
  );
}
