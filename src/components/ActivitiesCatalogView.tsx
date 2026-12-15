'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import {
  Clock,
  Eye,
  LayoutGrid,
  List,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { BRAND_QUOTES } from '@/data/seed';
import { formatMoney } from '@/lib/format';
import { SubpageHero } from '@/components/SubpageHero';
import { ActivityDetailModal } from '@/components/ActivityDetailModal';
import { EASE_OUT, HorizontalRuleReveal, SPRING_SNAPPY } from '@/components/MotionPrimitives';
import type { Activity, ActivityCategory } from '@/types/amas';

type QuickIntent =
  | 'none'
  | 'weekend'
  | 'contrast'
  | 'individual'
  | 'groups'
  | 'relax';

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
    descEs: 'Masajes personalizados de 50 minutos (sábados y domingos) y cuidado facial en cabina.',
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
  id: Exclude<QuickIntent, 'none'>;
  labelEs: string;
  labelEn: string;
  match: (a: Activity) => boolean;
}[] = [
  {
    id: 'weekend',
    labelEs: 'Solo fin de semana (Sáb–Dom)',
    labelEn: 'Weekends only (Sat–Sun)',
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

  const [catFilter, setCatFilter] = useState<'all' | ActivityCategory>('all');
  const [intent, setIntent] = useState<QuickIntent>('none');
  const [viewMode, setViewMode] = useState<'cards' | 'index'>('cards');
  const [query, setQuery] = useState('');
  const [previewActivity, setPreviewActivity] = useState<Activity | null>(null);

  // Allow direct links like /actividades?cat=masajes_facial from the Home page
  useEffect(() => {
    const param = searchParams.get('cat') as ActivityCategory | null;
    if (param && VALID_CATS.has(param)) {
      setCatFilter(param);
      setIntent('none');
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
      if (intentRule && !intentRule.match(a)) return false;
      if (!q) return true;
      const haystack = `${a.name.es} ${a.name.en} ${a.shortDesc.es} ${a.description.es} ${a.schedule.es} ${a.capacityLabel.es}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return haystack.includes(q);
    });
  }, [activeActivities, catFilter, intent, query]);

  // Group visible items by the 4 editorial collections so users never face a flat 22-card wall
  const groupedCollections = useMemo(() => {
    return COLLECTIONS.map((col) => ({
      ...col,
      items: filtered.filter((a) => a.category === col.id),
    })).filter((g) => g.items.length > 0);
  }, [filtered]);

  const hasActiveFilter = catFilter !== 'all' || intent !== 'none' || query.trim().length > 0;

  const resetAll = () => {
    setCatFilter('all');
    setIntent('none');
    setQuery('');
  };

  return (
    <div className="bg-[#0C0C0B] text-[#F6F2EA]">
      <SubpageHero
        image="/images/amas/holistic-massage-ceragem.webp"
        crumbEs="Servicios Adicionales"
        crumbEn="Add-on Services"
        titleEs="Servicios adicionales"
        titleEn="Add-on services"
        subtitleEs="22 actividades y terapias organizadas en cuatro colecciones. Encuentra lo que buscas por categoría, tipo de experiencia o en el índice rápido."
        subtitleEn="22 therapies and circuits organized into four clear collections. Browse by category, intention, or switch to the quick menu index."
      />

      <section className="bg-[#F6F2EA] py-14 text-[#111110] sm:py-20">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
          {/* ================================================================
              GUIDED FINDER BAR — CLEAN, INTUITIVE, ZERO GUESSWORK
             ================================================================ */}
          <div className="border border-[#111110]/12 bg-white p-5 sm:p-7">
            {/* Top Row: Search Input + View Mode Toggle */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1 max-w-xl">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#55534D]"
                  strokeWidth={1.6}
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    locale === 'es'
                      ? 'Buscar por nombre o necesidad (ej. masaje, hielo, relajación, sauna)...'
                      : 'Search by service or need (e.g. massage, ice, relaxation, sauna)...'
                  }
                  className="w-full border border-[#111110]/16 bg-[#FAF8F4] py-3 pl-11 pr-10 text-sm text-[#111110] placeholder:text-[#55534D]/75 focus:border-[#0C0C0B] focus:bg-white focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={locale === 'es' ? 'Limpiar búsqueda' : 'Clear search'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#55534D] hover:text-[#111110] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Cards vs Quick Index Toggle */}
              <div className="inline-flex self-start border border-[#111110]/16 bg-[#FAF8F4] p-1 md:self-auto">
                <button
                  type="button"
                  onClick={() => setViewMode('cards')}
                  className={`btn-press relative inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === 'cards' ? 'text-[#F6F2EA]' : 'text-[#55534D] hover:text-[#111110]'
                  }`}
                >
                  {viewMode === 'cards' && (
                    <motion.span
                      layoutId="servicesViewMode"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 bg-[#0C0C0B]"
                    />
                  )}
                  <LayoutGrid className="relative z-10 h-3.5 w-3.5" strokeWidth={1.7} />
                  <span className="relative z-10">{locale === 'es' ? 'Tarjetas' : 'Cards'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('index')}
                  className={`btn-press relative inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === 'index' ? 'text-[#F6F2EA]' : 'text-[#55534D] hover:text-[#111110]'
                  }`}
                >
                  {viewMode === 'index' && (
                    <motion.span
                      layoutId="servicesViewMode"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 bg-[#0C0C0B]"
                    />
                  )}
                  <List className="relative z-10 h-3.5 w-3.5" strokeWidth={1.7} />
                  <span className="relative z-10">
                    {locale === 'es' ? 'Índice rápido' : 'Quick menu'}
                  </span>
                </button>
              </div>
            </div>

            {/* Second Row: 4 Clear Collections + All */}
            <div className="mt-5 flex flex-wrap gap-2 border-t border-[#111110]/10 pt-5">
              <button
                type="button"
                onClick={() => setCatFilter('all')}
                className={`btn-press relative border px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  catFilter === 'all'
                    ? 'border-[#0C0C0B] text-[#F6F2EA]'
                    : 'border-[#111110]/16 bg-white text-[#111110] hover:border-[#D4A86A]'
                }`}
              >
                {catFilter === 'all' && (
                  <motion.span
                    layoutId="serviceCatTab"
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
                    onClick={() => setCatFilter(col.id)}
                    className={`btn-press relative border px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0C0C0B] text-[#F6F2EA]'
                        : 'border-[#111110]/16 bg-white text-[#111110] hover:border-[#D4A86A]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="serviceCatTab"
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

            {/* Third Row: Quick Intent Shortcuts in Plain Everyday Language */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[11.5px] font-medium text-[#55534D]">
                {locale === 'es' ? 'Atajos rápidos:' : 'Quick filters:'}
              </span>
              {QUICK_INTENTS.map((item) => {
                const active = intent === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIntent(active ? 'none' : item.id)}
                    className={`btn-press border px-3 py-1.5 text-[11.5px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1D5E52] bg-[#1D5E52] text-[#F6F2EA]'
                        : 'border-[#111110]/14 bg-[#FAF8F4] text-[#2B2926] hover:border-[#1D5E52] hover:text-[#1D5E52]'
                    }`}
                  >
                    {locale === 'es' ? item.labelEs : item.labelEn}
                  </button>
                );
              })}

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetAll}
                  className="ml-auto text-xs font-semibold text-[#1D5E52] underline underline-offset-4 hover:text-[#0C0C0B] cursor-pointer"
                >
                  {locale === 'es' ? 'Limpiar filtros' : 'Clear filters'}
                </button>
              )}
            </div>
          </div>

          {/* Active Results Status Line */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[#55534D]">
            <p className="tabular-nums-strict">
              {locale === 'es'
                ? `${filtered.length} de ${activeActivities.length} servicios disponibles — toca cualquiera para abrir su ficha completa.`
                : `${filtered.length} of ${activeActivities.length} services shown — tap any item to open its full dossier.`}
            </p>
          </div>

          {/* ================================================================
              GROUPED EDITORIAL SECTIONS (CARDS OR QUICK MENU INDEX)
             ================================================================ */}
          {groupedCollections.length > 0 ? (
            <div className="mt-10 space-y-16">
              {groupedCollections.map((group) => (
                <section key={group.id} aria-labelledby={`col-${group.id}`}>
                  <div className="flex flex-col gap-2 pb-5 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-xs font-semibold text-[#1D5E52] tabular-nums-strict">
                          {group.num}
                        </span>
                        <h2
                          id={`col-${group.id}`}
                          className="font-serif-editorial text-3xl font-normal leading-tight text-[#111110] sm:text-[40px]"
                        >
                          {locale === 'es' ? group.labelEs : group.labelEn}
                        </h2>
                      </div>
                      <p className="mt-1.5 max-w-2xl text-sm text-[#55534D]">
                        {locale === 'es' ? group.descEs : group.descEn}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-[#55534D] tabular-nums-strict">
                      {group.items.length}{' '}
                      {group.items.length === 1
                        ? locale === 'es'
                          ? 'servicio'
                          : 'service'
                        : locale === 'es'
                        ? 'servicios'
                        : 'services'}
                    </span>
                  </div>
                  <HorizontalRuleReveal className="bg-[#111110]/14" />

                  {viewMode === 'cards' ? (
                    /* Clean Scannable Editorial Cards */
                    <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {group.items.map((act, idx) => {
                        const isWeekendOnly =
                          act.allowedDays &&
                          act.allowedDays.includes(6) &&
                          act.allowedDays.includes(0);

                        return (
                          <motion.article
                            key={act.id}
                            initial={{ opacity: 0.01, y: 12 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.08 }}
                            transition={{
                              duration: 0.4,
                              delay: Math.min(idx % 3, 2) * 0.04,
                              ease: EASE_OUT,
                            }}
                            className="card-editorial group flex flex-col justify-between border border-[#111110]/12 bg-white hover:border-[#D4A86A]"
                          >
                            <div>
                              <button
                                type="button"
                                onClick={() => setPreviewActivity(act)}
                                className="relative block aspect-[16/10] w-full overflow-hidden bg-[#0C0C0B] text-left cursor-pointer"
                                aria-label={`${locale === 'es' ? 'Ver ficha de' : 'Preview'} ${act.name[locale]}`}
                              >
                                <img
                                  src={act.image}
                                  alt={act.name[locale]}
                                  loading="lazy"
                                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0B]/48 via-transparent to-transparent" />
                                {isWeekendOnly && (
                                  <span className="absolute left-3.5 top-3.5 bg-[#1D5E52] px-2.5 py-1 text-[10.5px] font-medium text-[#F6F2EA]">
                                    {locale === 'es' ? 'Solo Sáb–Dom' : 'Sat–Sun only'}
                                  </span>
                                )}
                                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 border border-[#F6F2EA]/30 bg-[#0C0C0B]/78 px-2.5 py-1 text-[11px] font-medium text-[#F6F2EA] backdrop-blur-sm transition-colors group-hover:border-[#D4A86A] group-hover:text-[#EBD2A8]">
                                  <Eye className="h-3 w-3" strokeWidth={1.7} />
                                  <span>{locale === 'es' ? 'Ver ficha' : 'Details'}</span>
                                </span>
                              </button>

                              <div className="p-5 sm:p-6">
                                <button
                                  type="button"
                                  onClick={() => setPreviewActivity(act)}
                                  className="text-left cursor-pointer"
                                >
                                  <h3 className="font-serif-editorial text-2xl leading-[1.12] text-[#111110] transition-colors group-hover:text-[#1D5E52] sm:text-[26px]">
                                    {act.name[locale]}
                                  </h3>
                                </button>

                                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#55534D]">
                                  <span className="inline-flex items-center gap-1.5">
                                    <Users className="h-3.5 w-3.5 text-[#1D5E52]" strokeWidth={1.6} />
                                    {act.capacityLabel[locale]}
                                  </span>
                                  <span className="inline-flex items-center gap-1.5">
                                    <Clock className="h-3.5 w-3.5 text-[#1D5E52]" strokeWidth={1.6} />
                                    {act.duration[locale]}
                                  </span>
                                </div>

                                <p className="mt-3 line-clamp-2 text-[13.5px] leading-relaxed text-[#55534D]">
                                  {act.shortDesc[locale]}
                                </p>

                                {act.requiresMedicalScreening && (
                                  <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#1D5E52]">
                                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
                                    <span>
                                      {locale === 'es'
                                        ? 'Con valoración / protocolo de seguridad'
                                        : 'Safety protocol / screening'}
                                    </span>
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-3 border-t border-[#111110]/10 bg-[#FAF7F2] px-5 py-3.5 sm:px-6">
                              <div>
                                <p className="text-sm font-semibold text-[#1D5E52] tabular-nums-strict">
                                  {formatMoney(act.priceCop, currency, settings.copPerUsd, locale)}
                                </p>
                                {act.priceCop !== null && act.priceCop > 0 && (
                                  <p className="text-[11px] text-[#55534D]">
                                    {act.priceUnit[locale]}
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setPreviewActivity(act)}
                                  className="btn-editorial border border-[#111110]/20 bg-white px-3 py-2 text-xs font-medium text-[#111110] hover:border-[#0C0C0B] cursor-pointer"
                                >
                                  {locale === 'es' ? 'Info' : 'Info'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    openBooking({ kind: 'activity', id: act.id, adults: 1 })
                                  }
                                  className="btn-editorial bg-[#0C0C0B] px-3.5 py-2 text-xs font-medium text-[#F6F2EA] hover:bg-[#1D5E52] cursor-pointer"
                                >
                                  {locale === 'es' ? 'Reservar' : 'Book'}
                                </button>
                              </div>
                            </div>
                          </motion.article>
                        );
                      })}
                    </div>
                  ) : (
                    /* Quick Hotel-Menu Index View — scan all 22 services in seconds */
                    <div className="mt-5 divide-y divide-[#111110]/10 border border-[#111110]/12 bg-white">
                      {group.items.map((act) => {
                        const isWeekendOnly =
                          act.allowedDays &&
                          act.allowedDays.includes(6) &&
                          act.allowedDays.includes(0);

                        return (
                          <div
                            key={act.id}
                            className="flex flex-col justify-between gap-4 px-5 py-4 transition-colors hover:bg-[#FAF8F4] sm:flex-row sm:items-center sm:px-6"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <button
                                  type="button"
                                  onClick={() => setPreviewActivity(act)}
                                  className="text-left cursor-pointer"
                                >
                                  <h3 className="font-serif-editorial text-2xl leading-snug text-[#111110] hover:text-[#1D5E52] transition-colors">
                                    {act.name[locale]}
                                  </h3>
                                </button>
                                {isWeekendOnly && (
                                  <span className="bg-[#EFF7F5] px-2 py-0.5 text-[10.5px] font-semibold text-[#1D5E52]">
                                    {locale === 'es' ? 'Sáb–Dom' : 'Sat–Sun'}
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-xs text-[#55534D]">
                                {act.capacityLabel[locale]} · {act.duration[locale]} ·{' '}
                                {act.schedule[locale]}
                              </p>
                            </div>

                            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                              <span className="mr-1 text-xs font-semibold text-[#1D5E52] tabular-nums-strict">
                                {formatMoney(act.priceCop, currency, settings.copPerUsd, locale)}
                              </span>
                              <button
                                type="button"
                                onClick={() => setPreviewActivity(act)}
                                className="btn-editorial inline-flex items-center gap-1.5 border border-[#111110]/20 bg-white px-3 py-2 text-xs font-medium text-[#111110] hover:border-[#0C0C0B] cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" strokeWidth={1.6} />
                                <span>{locale === 'es' ? 'Ver ficha' : 'Details'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  openBooking({ kind: 'activity', id: act.id, adults: 1 })
                                }
                                className="btn-editorial bg-[#0C0C0B] px-3.5 py-2 text-xs font-medium text-[#F6F2EA] hover:bg-[#1D5E52] cursor-pointer"
                              >
                                {locale === 'es' ? 'Reservar' : 'Book'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              ))}
            </div>
          ) : (
            <div className="mt-10 border border-[#111110]/14 bg-white p-12 text-center">
              <p className="font-serif-editorial text-2xl text-[#111110]">
                {locale === 'es'
                  ? 'No encontramos servicios con esa combinación de filtros.'
                  : 'No services match this combination of filters.'}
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
          <div className="mt-16 border border-[#111110]/14 bg-white p-6 text-xs leading-relaxed text-[#55534D] sm:p-8">
            <strong className="text-[#111110]">
              {locale === 'es'
                ? 'Consideraciones de programación y bienestar: '
                : 'Scheduling & safety notice: '}
            </strong>
            {BRAND_QUOTES.protocolNotice[locale]}
          </div>
        </div>
      </section>

      <ActivityDetailModal
        activity={previewActivity}
        list={filtered}
        onClose={() => setPreviewActivity(null)}
        onSelect={(next) => setPreviewActivity(next)}
      />
    </div>
  );
}
