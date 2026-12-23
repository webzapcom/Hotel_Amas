'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Clock,
  Info,
  MessageCircle,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { BRAND_QUOTES, RETREAT_CONEXION_DAYS } from '@/data/seed';
import { buildWhatsAppUrl, formatMoney } from '@/lib/format';
import { SubpageHero } from '@/components/SubpageHero';
import { ActivityDetailModal } from '@/components/ActivityDetailModal';
import {
  PendingInlineText,
  PendingPhotoTag,
  PendingSectionNotice,
} from '@/components/ClientPendingMarker';
import { EASE_OUT, HorizontalRuleReveal, SPRING_SNAPPY } from '@/components/MotionPrimitives';
import type { Activity, ActivityCategory } from '@/types/amas';

type QuickIntent = 'all' | 'weekend' | 'contrast' | 'individual' | 'groups' | 'relax';

interface CollectionMeta {
  id: ActivityCategory;
  num: string;
  labelEs: string;
  labelEn: string;
  descEs: string;
  descEn: string;
}

const COLLECTIONS: CollectionMeta[] = [
  {
    id: 'aguas_contraste',
    num: '01',
    labelEs: 'Aguas y Contraste',
    labelEn: 'Thermal & Contrast',
    descEs: 'Piscinas termales, jacuzzis con infusión herbal, sauna, turco e inmersión en hielo.',
    descEn: 'Thermal pools, herbal jacuzzis, sauna, steam chamber, and cold ice immersion.',
  },
  {
    id: 'terapias',
    num: '02',
    labelEs: 'Terapias y Equipos',
    labelEn: 'Therapies & Equipment',
    descEs: 'Sesiones individuales de recuperación física, alineación y bienestar integral.',
    descEn: 'One-on-one sessions for physical recovery, alignment, and holistic balance.',
  },
  {
    id: 'masajes_facial',
    num: '03',
    labelEs: 'Masajes y Facial',
    labelEn: 'Massages & Facial',
    descEs: 'Masajes personalizados de 50 minutos (sábados y domingos) y cuidado facial.',
    descEn: '50-minute personalized weekend massages and botanical facial care.',
  },
  {
    id: 'movimiento_verde',
    num: '04',
    labelEs: 'Movimiento y Naturaleza',
    labelEn: 'Movement & Nature',
    descEs: 'Yoga, ejercicios en agua termal, meditación, baño de sonido y caminatas guiadas.',
    descEn: 'Yoga, aquatic movement, guided meditation, sound baths, and reservoir walks.',
  },
];

const QUICK_INTENTS: {
  id: QuickIntent;
  labelEs: string;
  labelEn: string;
  match?: (a: Activity) => boolean;
}[] = [
  { id: 'all', labelEs: 'Cualquier objetivo', labelEn: 'Any goal' },
  {
    id: 'weekend',
    labelEs: 'Fin de semana (Sáb–Dom)',
    labelEn: 'Weekends (Sat–Sun)',
    match: (a) => Boolean(a.allowedDays && a.allowedDays.includes(6) && a.allowedDays.includes(0)),
  },
  {
    id: 'contrast',
    labelEs: 'Frío y calor',
    labelEn: 'Cold & heat',
    match: (a) =>
      ['act-hielo-estandar', 'act-contraste-grupal', 'act-sauna', 'act-turco'].includes(a.id),
  },
  {
    id: 'individual',
    labelEs: 'Sesiones 1 a 1',
    labelEn: 'One-on-one',
    match: (a) => a.maxGuestsPerSlot <= 2,
  },
  {
    id: 'groups',
    labelEs: 'Para grupos',
    labelEn: 'For groups',
    match: (a) => a.maxGuestsPerSlot >= 8,
  },
  {
    id: 'relax',
    labelEs: 'Relajación suave',
    labelEn: 'Gentle relaxation',
    match: (a) =>
      [
        'act-termales-hidropresion',
        'act-jacuzzi-infusion',
        'act-masaje-relajante',
        'act-meditacion-respiracion',
        'act-bano-sonido',
        'act-tratamiento-facial',
      ].includes(a.id),
  },
];

const VALID_CATS = new Set<ActivityCategory>([
  'aguas_contraste',
  'terapias',
  'masajes_facial',
  'movimiento_verde',
]);

export function ActivitiesCatalogView() {
  const { locale, currency, activities, settings, openBooking } = useStore();
  const searchParams = useSearchParams();
  const reduceMotion = useReducedMotion();

  const [catFilter, setCatFilter] = useState<'all' | ActivityCategory>('all');
  const [intent, setIntent] = useState<QuickIntent>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>('');
  const [mobileModalActivity, setMobileModalActivity] = useState<Activity | null>(null);

  useEffect(() => {
    const param = searchParams.get('cat') as ActivityCategory | null;
    if (param && VALID_CATS.has(param)) {
      setCatFilter(param);
      setIntent('all');
    }
  }, [searchParams]);

  const activeActivities = useMemo(() => activities.filter((a) => a.active), [activities]);

  const countByCategory = useMemo(() => {
    const counts: Record<ActivityCategory, number> = {
      aguas_contraste: 0,
      terapias: 0,
      masajes_facial: 0,
      movimiento_verde: 0,
    };
    for (const a of activeActivities) {
      counts[a.category] = (counts[a.category] || 0) + 1;
    }
    return counts;
  }, [activeActivities]);

  const filtered = useMemo(() => {
    const q = query
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    const intentRule = QUICK_INTENTS.find((it) => it.id === intent);

    return activeActivities.filter((a) => {
      if (catFilter !== 'all' && a.category !== catFilter) return false;
      if (intentRule?.match && !intentRule.match(a)) return false;
      if (!q) return true;
      const haystack = `${a.name.es} ${a.name.en} ${a.shortDesc.es} ${a.description.es} ${a.schedule.es} ${a.capacityLabel.es}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return haystack.includes(q);
    });
  }, [activeActivities, catFilter, intent, query]);

  // Keep the desktop live stage synced with the currently visible list
  const activeStageActivity = useMemo(() => {
    if (filtered.length === 0) return null;
    return filtered.find((a) => a.id === selectedId) || filtered[0];
  }, [filtered, selectedId]);

  const groupedCollections = useMemo(() => {
    return COLLECTIONS.map((col) => ({
      ...col,
      items: filtered.filter((a) => a.category === col.id),
    })).filter((g) => g.items.length > 0);
  }, [filtered]);

  const activeStageRetreatDays = useMemo(() => {
    if (!activeStageActivity) return [];
    return RETREAT_CONEXION_DAYS.filter((d) =>
      d.items.some((it) => it.activityId === activeStageActivity.id)
    );
  }, [activeStageActivity]);

  const hasActiveFilter = catFilter !== 'all' || intent !== 'all' || query.trim().length > 0;

  const resetAll = () => {
    setCatFilter('all');
    setIntent('all');
    setQuery('');
  };

  const activeStageWaHref = activeStageActivity
    ? buildWhatsAppUrl(
        settings.contactWhatsapp,
        locale === 'es'
          ? `Hola Hotel Amas, quiero consultar disponibilidad y tarifa para "${activeStageActivity.name.es}".`
          : `Hello Hotel Amas, I would like to inquire about availability and rates for "${activeStageActivity.name.en}".`
      )
    : '/contacto';

  const isExternalWa = activeStageWaHref.startsWith('http');

  return (
    <div className="bg-[#0C0C0B] text-[#F6F2EA]">
      <SubpageHero
        image="/images/amas/holistic-massage-ceragem.webp"
        crumbEs="Servicios Adicionales"
        crumbEn="Add-on Services"
        titleEs="Carta de servicios adicionales"
        titleEn="Menu of add-on services"
        subtitleEs="Explora nuestros 22 servicios en una sola carta interactiva. Selecciona cualquiera para ver horarios, cupos, protocolo y reservar tu turno al instante."
        subtitleEn="Explore all 22 standalone services in one interactive menu. Select any service to inspect hours, capacities, protocols, and book instantly."
      />

      <section className="bg-[#F6F2EA] py-12 text-[#111110] sm:py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
          {activeActivities.some((a) => a.priceCop === null || a.priceCop <= 0) && (
            <PendingSectionNotice
              className="mb-8"
              title="FALTA INFORMACIÓN DEL CLIENTE EN SERVICIOS ADICIONALES"
              items={[
                'Tarifa oficial en COP de cada uno de los 22 servicios (y tarifa adicional cuando Terapia de Contraste Grupal pasa de 15 a 30 personas).',
                'Fotos reales con luz de día de cada espacio: piscinas termales, jacuzzis con infusión herbal, sauna, turco, tinas de hielo, camillas Ceragem, luz infrarroja, cabina de masajes/facial, yoga y caminatas.',
                'Confirmar horarios exactos de apertura/cierre de los servicios que hoy figuran como "Según turnos diarios".',
              ]}
            />
          )}

          {/* ================================================================
              SINGLE-BAND ARCHITECTURAL FINDER (CLEAN, LOW-NOISE, INSTANT)
             ================================================================ */}
          <div className="border-b border-[#111110]/14 pb-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              {/* 4 Editorial Collection Tabs */}
              <div className="flex flex-wrap items-center gap-1.5" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={catFilter === 'all'}
                  onClick={() => setCatFilter('all')}
                  className={`btn-press relative border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    catFilter === 'all'
                      ? 'border-[#0C0C0B] text-[#F6F2EA]'
                      : 'border-[#111110]/14 bg-white text-[#111110] hover:border-[#D4A86A]'
                  }`}
                >
                  {catFilter === 'all' && (
                    <motion.span
                      layoutId="menuCollectionPill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 bg-[#0C0C0B]"
                    />
                  )}
                  <span className="relative z-10 tabular-nums-strict">
                    {locale === 'es'
                      ? `Todas (${activeActivities.length})`
                      : `All (${activeActivities.length})`}
                  </span>
                </button>

                {COLLECTIONS.map((col) => {
                  const active = catFilter === col.id;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCatFilter(col.id)}
                      className={`btn-press relative border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[#0C0C0B] text-[#F6F2EA]'
                          : 'border-[#111110]/14 bg-white text-[#111110] hover:border-[#D4A86A]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="menuCollectionPill"
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 bg-[#0C0C0B]"
                        />
                      )}
                      <span className="relative z-10 tabular-nums-strict">
                        {locale === 'es' ? col.labelEs : col.labelEn} ({countByCategory[col.id]})
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Right: Compact Outcome Select + Instant Search */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <select
                  aria-label={locale === 'es' ? 'Filtrar por objetivo' : 'Filter by goal'}
                  value={intent}
                  onChange={(e) => setIntent(e.target.value as QuickIntent)}
                  className="border border-[#111110]/16 bg-white px-3.5 py-2.5 text-xs font-medium text-[#111110] focus:border-[#0C0C0B] focus:outline-none cursor-pointer"
                >
                  {QUICK_INTENTS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {locale === 'es' ? item.labelEs : item.labelEn}
                    </option>
                  ))}
                </select>

                <div className="relative w-full sm:w-64">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#55534D]"
                    strokeWidth={1.6}
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={
                      locale === 'es' ? 'Buscar servicio...' : 'Search service...'
                    }
                    className="w-full border border-[#111110]/16 bg-white py-2.5 pl-9 pr-8 text-xs text-[#111110] placeholder:text-[#55534D]/75 focus:border-[#0C0C0B] focus:outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label={locale === 'es' ? 'Limpiar búsqueda' : 'Clear search'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#55534D] hover:text-[#111110] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {hasActiveFilter && (
              <div className="mt-4 flex items-center justify-between gap-3 text-xs text-[#55534D]">
                <span className="tabular-nums-strict">
                  {locale === 'es'
                    ? `Mostrando ${filtered.length} de ${activeActivities.length} servicios`
                    : `Showing ${filtered.length} of ${activeActivities.length} services`}
                </span>
                <button
                  type="button"
                  onClick={resetAll}
                  className="font-semibold text-[#1D5E52] underline underline-offset-4 hover:text-[#0C0C0B] cursor-pointer"
                >
                  {locale === 'es' ? 'Restablecer vista completa' : 'Reset all filters'}
                </button>
              </div>
            )}
          </div>

          {/* ================================================================
              SPLIT-STAGE EDITORIAL DIRECTORY (ZERO CARD FATIGUE)
              Desktop: Left interactive luxury menu (7 cols) + Right sticky live stage (5 cols)
              Mobile: Clean scannable rows with thumbnail -> swipe-down detail sheet
             ================================================================ */}
          {groupedCollections.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
              {/* LEFT PANEL: LUXURY INTERACTIVE SERVICE MENU */}
              <div className="space-y-12 lg:col-span-7">
                {groupedCollections.map((group) => (
                  <div key={group.id}>
                    <div className="flex items-baseline justify-between gap-4 pb-3">
                      <div>
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-mono text-xs font-semibold text-[#1D5E52] tabular-nums-strict">
                            {group.num}
                          </span>
                          <h2 className="font-serif-editorial text-2xl font-normal text-[#111110] sm:text-3xl">
                            {locale === 'es' ? group.labelEs : group.labelEn}
                          </h2>
                        </div>
                        <p className="mt-1 text-xs text-[#55534D]">
                          {locale === 'es' ? group.descEs : group.descEn}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-[#55534D] tabular-nums-strict">
                        {String(group.items.length).padStart(2, '0')}
                      </span>
                    </div>
                    <HorizontalRuleReveal className="bg-[#111110]/16" />

                    <div className="divide-y divide-[#111110]/10">
                      {group.items.map((act) => {
                        const isSelected = activeStageActivity?.id === act.id;
                        const isWeekendOnly =
                          act.allowedDays &&
                          act.allowedDays.includes(6) &&
                          act.allowedDays.includes(0);

                        return (
                          <div
                            key={act.id}
                            onMouseEnter={() => setSelectedId(act.id)}
                            className="relative"
                          >
                            {isSelected && (
                              <motion.span
                                layoutId="activeServiceRowBg"
                                transition={SPRING_SNAPPY}
                                className="pointer-events-none absolute inset-0 hidden border-l-2 border-[#1D5E52] bg-white lg:block"
                                aria-hidden="true"
                              />
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedId(act.id);
                                if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                                  setMobileModalActivity(act);
                                }
                              }}
                              className="btn-press group relative z-10 flex w-full items-center justify-between gap-4 px-2 py-4 text-left transition-colors sm:px-4 cursor-pointer"
                            >
                              {/* Mobile-only crisp square thumbnail so touch browsing feels visual */}
                              <img
                                src={act.image}
                                alt=""
                                loading="lazy"
                                className="h-14 w-14 shrink-0 object-cover border border-[#111110]/10 lg:hidden"
                              />

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3
                                    className={`font-serif-editorial text-xl leading-snug transition-colors sm:text-[23px] ${
                                      isSelected
                                        ? 'text-[#1D5E52]'
                                        : 'text-[#111110] group-hover:text-[#1D5E52]'
                                    }`}
                                  >
                                    {act.name[locale]}
                                  </h3>
                                  {isWeekendOnly && (
                                    <span className="border border-[#1D5E52]/25 bg-[#EFF7F5] px-2 py-0.5 text-[10px] font-semibold text-[#1D5E52]">
                                      {locale === 'es' ? 'Sáb–Dom' : 'Sat–Sun'}
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[#55534D]">
                                  <span>{act.capacityLabel[locale]}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{act.duration[locale]}</span>
                                </p>
                              </div>

                              <div className="flex shrink-0 items-center gap-3">
                                {act.priceCop !== null && act.priceCop > 0 ? (
                                  <span className="hidden text-xs font-semibold text-[#1D5E52] tabular-nums-strict sm:inline">
                                    {formatMoney(act.priceCop, currency, settings.copPerUsd, locale)}
                                  </span>
                                ) : (
                                  <PendingInlineText
                                    text="FALTA TARIFA"
                                    className="hidden sm:inline-flex"
                                  />
                                )}
                                <ArrowRight
                                  className={`h-4 w-4 transition-transform duration-200 ${
                                    isSelected
                                      ? 'translate-x-0.5 text-[#1D5E52]'
                                      : 'text-[#111110]/35 group-hover:translate-x-0.5 group-hover:text-[#111110]'
                                  }`}
                                  strokeWidth={1.6}
                                />
                              </div>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* RIGHT PANEL (DESKTOP): STICKY LIVE EDITORIAL STAGE */}
              {activeStageActivity && (
                <aside className="hidden lg:sticky lg:top-24 lg:col-span-5 lg:block">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeStageActivity.id}
                      initial={reduceMotion ? { opacity: 1 } : { opacity: 0.25, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0.25, y: -6 }}
                      transition={{ duration: 0.24, ease: EASE_OUT }}
                      className="max-h-[calc(100dvh-196px)] overflow-y-auto border border-[#111110]/14 bg-white shadow-[0_24px_60px_-24px_rgba(17,17,16,0.18)]"
                    >
                      {/* Live Photo Header */}
                      <div className="relative aspect-[16/8.5] w-full overflow-hidden bg-[#0C0C0B]">
                        <PendingPhotoTag
                          label={`FOTO PROVISIONAL · Enviar foto real de ${activeStageActivity.name.es}`}
                          position="top-left"
                        />
                        <img
                          src={activeStageActivity.image}
                          alt={activeStageActivity.name[locale]}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0B]/75 via-[#0C0C0B]/15 to-transparent" />
                        <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3 text-[#F6F2EA]">
                          <p className="font-serif-editorial text-3xl leading-[1.06]">
                            {activeStageActivity.name[locale]}
                          </p>
                        </div>
                      </div>

                      {/* Dossier Body */}
                      <div className="p-5">
                        <div className="flex items-baseline justify-between gap-4 border-b border-[#111110]/10 pb-4">
                          <span className="text-xs font-medium text-[#55534D]">
                            {locale === 'es' ? 'Tarifa' : 'Rate'}
                          </span>
                          <div className="text-right">
                            {activeStageActivity.priceCop !== null &&
                            activeStageActivity.priceCop > 0 ? (
                              <>
                                <p className="text-base font-semibold text-[#1D5E52] tabular-nums-strict">
                                  {formatMoney(
                                    activeStageActivity.priceCop,
                                    currency,
                                    settings.copPerUsd,
                                    locale
                                  )}
                                </p>
                                <p className="text-[11px] text-[#55534D]">
                                  {activeStageActivity.priceUnit[locale]}
                                </p>
                              </>
                            ) : (
                              <PendingInlineText text="FALTA TARIFA (COP)" />
                            )}
                          </div>
                        </div>

                        <p className="mt-4 text-sm leading-[1.68] text-[#2B2926]">
                          {activeStageActivity.description[locale]}
                        </p>

                        {/* 3-Cell Operational Specs */}
                        <div className="mt-5 grid grid-cols-2 gap-2.5">
                          <div className="border border-[#111110]/10 bg-[#FAF8F4] p-3.5">
                            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1D5E52]">
                              <Users className="h-3.5 w-3.5" strokeWidth={1.6} />
                              <span>{locale === 'es' ? 'Capacidad' : 'Capacity'}</span>
                            </p>
                            <p className="mt-1 text-xs font-medium text-[#111110]">
                              {activeStageActivity.capacityLabel[locale]}
                            </p>
                          </div>

                          <div className="border border-[#111110]/10 bg-[#FAF8F4] p-3.5">
                            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1D5E52]">
                              <Clock className="h-3.5 w-3.5" strokeWidth={1.6} />
                              <span>{locale === 'es' ? 'Duración' : 'Duration'}</span>
                            </p>
                            <p className="mt-1 text-xs font-medium text-[#111110]">
                              {activeStageActivity.duration[locale]}
                            </p>
                          </div>

                          <div className="col-span-2 border border-[#111110]/10 bg-[#FAF8F4] p-3.5">
                            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1D5E52]">
                              <Calendar className="h-3.5 w-3.5" strokeWidth={1.6} />
                              <span>{locale === 'es' ? 'Horarios y turnos' : 'Schedule & slots'}</span>
                            </p>
                            <p className="mt-1 text-xs font-medium text-[#111110]">
                              {activeStageActivity.schedule[locale]}
                            </p>
                            {activeStageActivity.timeSlots.length > 0 && (
                              <div className="mt-2.5 flex flex-wrap gap-1.5">
                                {activeStageActivity.timeSlots.map((slot) => (
                                  <span
                                    key={slot}
                                    className="border border-[#111110]/12 bg-white px-2 py-0.5 text-[11px] font-medium text-[#2B2926] tabular-nums-strict"
                                  >
                                    {slot}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {activeStageActivity.groupTierNote && (
                          <div className="mt-3.5 flex items-start gap-2 border border-[#D4A86A]/45 bg-[#FAF4E8] p-3 text-xs leading-relaxed text-[#4A3815]">
                            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9B7332]" strokeWidth={1.7} />
                            <span>{activeStageActivity.groupTierNote[locale]}</span>
                          </div>
                        )}

                        {activeStageActivity.requiresMedicalScreening && (
                          <div className="mt-3.5 flex items-start gap-2 border border-[#1D5E52]/25 bg-[#EFF7F5] p-3 text-xs leading-relaxed text-[#14473E]">
                            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1D5E52]" strokeWidth={1.7} />
                            <span>
                              {locale === 'es'
                                ? 'Sujeta a valoración médica previa y protocolo de seguridad.'
                                : 'Subject to prior medical screening and safety protocol.'}
                            </span>
                          </div>
                        )}

                        {activeStageRetreatDays.length > 0 && (
                          <div className="mt-3.5 flex items-center justify-between gap-2 border border-[#111110]/10 bg-[#FAF8F4] px-3.5 py-2.5 text-[11.5px]">
                            <span className="text-[#2B2926]">
                              {locale === 'es'
                                ? `Incluida en Experiencia 5D (${activeStageRetreatDays
                                    .map((d) => `Día ${d.dayNumber}`)
                                    .join(', ')})`
                                : `Included in 5D Experience (${activeStageRetreatDays
                                    .map((d) => `Day ${d.dayNumber}`)
                                    .join(', ')})`}
                            </span>
                            <Link
                              href="/retiro-conexion"
                              className="shrink-0 font-semibold text-[#1D5E52] underline underline-offset-4 hover:text-[#0C0C0B]"
                            >
                              {locale === 'es' ? 'Ver 5D' : 'View 5D'}
                            </Link>
                          </div>
                        )}

                        {/* Direct Actions */}
                        <div className="mt-6 flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              openBooking({
                                kind: 'activity',
                                id: activeStageActivity.id,
                                adults: 1,
                              })
                            }
                            className="btn-editorial flex-1 bg-[#0C0C0B] px-5 py-3 text-xs font-medium text-[#F6F2EA] hover:bg-[#1D5E52] cursor-pointer"
                          >
                            {locale === 'es' ? 'Solicitar turno' : 'Request time slot'}
                          </button>

                          {isExternalWa ? (
                            <a
                              href={activeStageWaHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-editorial inline-flex items-center gap-1.5 border border-[#111110]/20 bg-white px-4 py-3 text-xs font-medium text-[#111110] hover:border-[#1D5E52] hover:text-[#1D5E52]"
                            >
                              <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.7} />
                              <span>WhatsApp</span>
                            </a>
                          ) : (
                            <Link
                              href="/contacto"
                              className="btn-editorial inline-flex items-center gap-1.5 border border-[#111110]/20 bg-white px-4 py-3 text-xs font-medium text-[#111110] hover:border-[#1D5E52] hover:text-[#1D5E52]"
                            >
                              <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.7} />
                              <span>{locale === 'es' ? 'Consultar' : 'Inquire'}</span>
                            </Link>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </aside>
              )}
            </div>
          ) : (
            <div className="mt-10 border border-[#111110]/14 bg-white p-12 text-center">
              <p className="font-serif-editorial text-2xl text-[#111110]">
                {locale === 'es'
                  ? 'No encontramos servicios con esa combinación.'
                  : 'No services match this selection.'}
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="btn-editorial mt-4 bg-[#0C0C0B] px-5 py-2.5 text-xs font-medium text-[#F6F2EA] hover:bg-[#1D5E52] cursor-pointer"
              >
                {locale === 'es' ? 'Ver los 22 servicios' : 'Show all 22 services'}
              </button>
            </div>
          )}

          {/* Safety & Scheduling Notice */}
          <div className="mt-14 border border-[#111110]/12 bg-white p-6 text-xs leading-relaxed text-[#55534D] sm:p-7">
            <strong className="text-[#111110]">
              {locale === 'es'
                ? 'Consideraciones de programación y bienestar: '
                : 'Scheduling & safety notice: '}
            </strong>
            {BRAND_QUOTES.protocolNotice[locale]}
          </div>
        </div>
      </section>

      {/* Mobile Swipe-Down Detail Sheet */}
      <ActivityDetailModal
        activity={mobileModalActivity}
        list={filtered}
        onClose={() => setMobileModalActivity(null)}
        onSelect={(next) => {
          setMobileModalActivity(next);
          setSelectedId(next.id);
        }}
      />
    </div>
  );
}
