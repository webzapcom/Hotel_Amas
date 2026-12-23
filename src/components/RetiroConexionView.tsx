'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Eye,
  Info,
  LayoutGrid,
  List,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import {
  BRAND_QUOTES,
  OPTIONAL_RETREAT_EXTRAS,
  RETREAT_CONEXION_DAYS,
  RETREAT_CYCLES,
} from '@/data/seed';
import { formatMoney } from '@/lib/format';
import { ThermalCanvas } from '@/components/ThermalCanvas';
import { LuxuryButton } from '@/components/LuxuryButton';
import { ActivityDetailModal } from '@/components/ActivityDetailModal';
import {
  PendingInlineText,
  PendingPhotoTag,
  PendingSectionNotice,
} from '@/components/ClientPendingMarker';
import {
  EASE_LUXURY,
  EASE_OUT,
  MotionLineReveal,
  MotionReveal,
  SPRING_SNAPPY,
} from '@/components/MotionPrimitives';
import type { Activity, RetreatDayItem } from '@/types/amas';

const PERIOD_ORDER: RetreatDayItem['period'][] = ['morning', 'midday', 'afternoon', 'evening'];

const PERIOD_LABELS: Record<RetreatDayItem['period'], { es: string; en: string }> = {
  morning: { es: 'Mañana', en: 'Morning' },
  midday: { es: 'Mediodía', en: 'Midday' },
  afternoon: { es: 'Tarde', en: 'Afternoon' },
  evening: { es: 'Atardecer & Noche', en: 'Evening & Night' },
};

const SHORT_DAY_TITLES: Record<1 | 2 | 3 | 4 | 5, { es: string; en: string }> = {
  1: { es: 'Bienvenida', en: 'Welcome' },
  2: { es: 'Activación', en: 'Activation' },
  3: { es: 'Restauración', en: 'Restoration' },
  4: { es: 'Nutrición', en: 'Nourish' },
  5: { es: 'Integración', en: 'Integration' },
};

export function RetiroConexionView() {
  const { locale, currency, settings, plans, activities, openBooking } = useStore();
  const [selectedDay, setSelectedDay] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [viewMode, setViewMode] = useState<'single' | 'overview'>('single');
  const [selectedCycleIdx, setSelectedCycleIdx] = useState(0);
  const [previewActivity, setPreviewActivity] = useState<Activity | null>(null);

  const retreatPlan = plans.find((p) => p.id === 'retiro-conexion-renueva') || plans[0];
  const currentDay = RETREAT_CONEXION_DAYS.find((d) => d.dayNumber === selectedDay)!;

  const activityById = useMemo(() => {
    const map = new Map<string, Activity>();
    for (const a of activities) map.set(a.id, a);
    return map;
  }, [activities]);

  // All linked activities in the retreat so arrows inside the modal step through retreat therapies
  const retreatLinkedActivities = useMemo(() => {
    const seen = new Set<string>();
    const list: Activity[] = [];
    for (const d of RETREAT_CONEXION_DAYS) {
      for (const it of d.items) {
        if (it.activityId && !seen.has(it.activityId)) {
          const found = activityById.get(it.activityId);
          if (found) {
            seen.add(it.activityId);
            list.push(found);
          }
        }
      }
    }
    return list;
  }, [activityById]);

  const groupedPeriods = useMemo(() => {
    return PERIOD_ORDER.map((period) => ({
      period,
      items: currentDay.items.filter((it) => it.period === period),
    })).filter((g) => g.items.length > 0);
  }, [currentDay]);

  const goPrevDay = () => {
    setSelectedDay((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3 | 4 | 5) : 5));
  };

  const goNextDay = () => {
    setSelectedDay((prev) => (prev < 5 ? ((prev + 1) as 1 | 2 | 3 | 4 | 5) : 1));
  };

  return (
    <div className="bg-[#0C0C0B] text-[#F6F2EA]">
      {/* ====================================================================
          1. FULL-BLEED EDITORIAL HERO — CONEXIÓN · RENUEVA (5D / 4N)
         ==================================================================== */}
      <section className="relative flex min-h-[82svh] w-full flex-col justify-end overflow-hidden bg-[#0C0C0B] pt-32 pb-12 sm:pb-16">
        <motion.img
          src="/images/amas/hero-sanctuary-lake.webp"
          alt="Experiencia de Conexión — Hotel Amas"
          fetchPriority="high"
          initial={{ scale: 1.05, opacity: 0.45 }}
          animate={{ scale: 1, opacity: 0.58 }}
          transition={{ duration: 1.05, ease: EASE_LUXURY }}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0C0C0B]/75 via-[#0C0C0B]/35 to-[#0C0C0B]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C0C0B]/82 via-[#0C0C0B]/35 to-transparent" />
        <ThermalCanvas className="opacity-65" />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-10">
          <div className="mb-4">
            <PendingPhotoTag
              label="FOTO PROVISIONAL · Enviar foto real horizontal del hotel / lago"
              position="inline"
            />
          </div>
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-2 text-xs text-[#F6F2EA]/65"
          >
            <Link href="/" className="hover:text-[#EBD2A8] transition-colors">
              {locale === 'es' ? 'Inicio' : 'Home'}
            </Link>
            <span className="text-[#D4A86A]">/</span>
            <span className="text-[#EBD2A8]">
              {locale === 'es' ? 'Experiencia de Conexión · 5 Días' : 'Connection Experience · 5 Days'}
            </span>
          </nav>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <h1 className="font-serif-editorial text-[44px] font-normal leading-[0.98] tracking-[-0.03em] text-[#F6F2EA] sm:text-[70px] lg:text-[88px] text-balance">
                <MotionLineReveal delay={0.05}>
                  {locale === 'es' ? (
                    <>
                      Experiencia de <span className="italic text-[#EBD2A8]">Conexión</span>
                    </>
                  ) : (
                    <>
                      Connection <span className="italic text-[#EBD2A8]">Experience</span>
                    </>
                  )}
                </MotionLineReveal>
              </h1>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.58, delay: 0.18, ease: EASE_OUT }}
                className="mt-5 max-w-[62ch] text-[15.5px] leading-[1.68] text-[#F6F2EA]/82 sm:text-[17.5px]"
              >
                {locale === 'es'
                  ? 'Cinco días y cuatro noches diseñados en arco progresivo: Bienvenida, Activación, Restauración, Nutrición e Integración. Aguas termales, contraste frío-calor, terapias manuales, alimentación consciente y descanso profundo en Hotel Amas.'
                  : 'Five days and four nights structured in a progressive arc: Welcome, Activation, Restoration, Nourish & Integration. Thermal waters, cold-heat contrast, holistic therapies, conscious dining & deep rest at Hotel Amas.'}
              </motion.p>
            </div>

            {/* Pricing + Primary CTA */}
            <div className="border border-[#D4A86A]/35 bg-[#141413]/90 p-6 backdrop-blur-md lg:col-span-4">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-xs text-[#F6F2EA]/65">
                    {locale === 'es' ? 'Duración oficial' : 'Official duration'}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-[#EBD2A8]">
                    {retreatPlan?.duration[locale] || (locale === 'es' ? '5 Días · 4 Noches' : '5 Days · 4 Nights')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#F6F2EA]/65">
                    {locale === 'es' ? 'Inversión' : 'Rate'}
                  </p>
                  {retreatPlan?.priceCop !== null && retreatPlan?.priceCop !== undefined && retreatPlan.priceCop > 0 ? (
                    <p className="mt-0.5 font-serif-editorial text-2xl text-[#F6F2EA] tabular-nums-strict">
                      {formatMoney(retreatPlan.priceCop, currency, settings.copPerUsd, locale)}
                    </p>
                  ) : (
                    <div className="mt-1">
                      <PendingInlineText text="FALTA TARIFA (COP)" tone="dark" />
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <LuxuryButton
                  variant="gold"
                  size="md"
                  className="w-full"
                  onClick={() =>
                    openBooking({
                      kind: 'plan',
                      id: 'retiro-conexion-renueva',
                      adults: 1,
                    })
                  }
                >
                  {locale === 'es' ? 'Solicitar cupo' : 'Request spot'}
                </LuxuryButton>
              </div>
              <p className="mt-3 text-[11.5px] leading-relaxed text-[#F6F2EA]/60">
                {locale === 'es'
                  ? 'Check-in Día 1 a las 2:00 p. m. · Check-out Día 5 a las 12:00 m.'
                  : 'Day 1 check-in 2:00 p.m. · Day 5 check-out 12:00 p.m.'}
              </p>
            </div>
          </div>

          {/* 3 Official Entry Cycles Strip */}
          <div className="mt-10 grid grid-cols-1 gap-3 border-t border-[#F6F2EA]/14 pt-6 sm:grid-cols-3">
            {RETREAT_CYCLES.map((cycle, idx) => {
              const active = selectedCycleIdx === idx;
              return (
                <button
                  key={cycle.es}
                  type="button"
                  onClick={() => setSelectedCycleIdx(idx)}
                  className={`btn-editorial relative flex items-center justify-between gap-3 border px-4 py-3.5 text-left cursor-pointer ${
                    active
                      ? 'border-[#D4A86A] text-[#F6F2EA]'
                      : 'border-[#F6F2EA]/14 bg-[#141413]/70 text-[#F6F2EA]/78 hover:border-[#F6F2EA]/35'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="retreatCycleIndicator"
                      transition={SPRING_SNAPPY}
                      className="pointer-events-none absolute inset-0 bg-[#D4A86A]/14"
                      aria-hidden="true"
                    />
                  )}
                  <div className="relative z-10 flex items-center gap-3">
                    <Calendar
                      className={`h-4 w-4 shrink-0 ${active ? 'text-[#EBD2A8]' : 'text-[#D4A86A]/70'}`}
                      strokeWidth={1.6}
                    />
                    <div>
                      <p className="text-sm font-medium">{cycle[locale]}</p>
                      <p className="text-[11px] text-[#F6F2EA]/55 tabular-nums-strict">
                        {locale === 'es' ? 'Ingreso 2:00 p. m. · Salida 12:00 m.' : 'In 2:00 p.m. · Out 12:00 p.m.'}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`relative z-10 h-2 w-2 rounded-full transition-colors ${active ? 'bg-[#D4A86A]' : 'bg-[#F6F2EA]/20'}`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ====================================================================
          2. 5-DAY PROGRESSIVE ARC & INTERACTIVE TIMELINE (MINERAL BONE)
         ==================================================================== */}
      <section className="bg-[#F6F2EA] py-20 text-[#111110] sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
          {/* Header + View Mode Switch */}
          <div className="flex flex-col gap-6 border-b border-[#111110]/12 pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-serif-editorial text-[36px] font-normal leading-[1.04] tracking-[-0.02em] sm:text-[56px]">
                {locale === 'es' ? 'Itinerario día por día' : 'The five-day journey'}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#55534D]">
                {locale === 'es'
                  ? 'Cada terapia señalada con “Ver ficha” abre su ventana informativa con cupos, duración y protocolos sin salir del programa.'
                  : 'Every therapy marked with “View dossier” opens its full capacity, duration, and protocol sheet right here.'}
              </p>
            </div>

            <div className="inline-flex self-start border border-[#111110]/16 bg-white p-1">
              <button
                type="button"
                onClick={() => setViewMode('single')}
                className={`btn-press relative inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'single' ? 'text-[#F6F2EA]' : 'text-[#55534D] hover:text-[#111110]'
                }`}
              >
                {viewMode === 'single' && (
                  <motion.span
                    layoutId="retreatViewModePill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 bg-[#0C0C0B]"
                  />
                )}
                <List className="relative z-10 h-3.5 w-3.5" strokeWidth={1.7} />
                <span className="relative z-10">{locale === 'es' ? 'Día a día' : 'Day by day'}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('overview')}
                className={`btn-press relative inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'overview' ? 'text-[#F6F2EA]' : 'text-[#55534D] hover:text-[#111110]'
                }`}
              >
                {viewMode === 'overview' && (
                  <motion.span
                    layoutId="retreatViewModePill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 bg-[#0C0C0B]"
                  />
                )}
                <LayoutGrid className="relative z-10 h-3.5 w-3.5" strokeWidth={1.7} />
                <span className="relative z-10">
                  {locale === 'es' ? 'Vista completa (5 días)' : 'Full 5-day overview'}
                </span>
              </button>
            </div>
          </div>

          {viewMode === 'single' ? (
            <>
              {/* 5-Arc Day Selector Rail */}
              <div
                role="tablist"
                aria-label={locale === 'es' ? 'Días de la experiencia' : 'Experience days'}
                className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-5"
              >
                {RETREAT_CONEXION_DAYS.map((day) => {
                  const active = selectedDay === day.dayNumber;
                  return (
                    <button
                      key={day.dayNumber}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => setSelectedDay(day.dayNumber)}
                      className={`relative border px-4 py-4 text-left transition-colors cursor-pointer active:scale-[0.99] ${
                        active
                          ? 'border-[#0C0C0B] bg-[#0C0C0B] text-[#F6F2EA]'
                          : 'border-[#111110]/14 bg-white text-[#111110] hover:border-[#D4A86A]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-semibold tabular-nums-strict ${
                            active ? 'text-[#D4A86A]' : 'text-[#1D5E52]'
                          }`}
                        >
                          {locale === 'es' ? `Día 0${day.dayNumber}` : `Day 0${day.dayNumber}`}
                        </span>
                        <span
                          className={`text-[11px] tabular-nums-strict ${
                            active ? 'text-[#F6F2EA]/55' : 'text-[#55534D]'
                          }`}
                        >
                          {day.items.length} {locale === 'es' ? 'bloques' : 'blocks'}
                        </span>
                      </div>
                      <p className="mt-1.5 font-serif-editorial text-2xl leading-tight">
                        {SHORT_DAY_TITLES[day.dayNumber][locale]}
                      </p>
                      <p
                        className={`mt-1 text-xs line-clamp-1 ${
                          active ? 'text-[#F6F2EA]/72' : 'text-[#55534D]'
                        }`}
                      >
                        {day.theme[locale]}
                      </p>
                      {active && (
                        <motion.span
                          layoutId="retreatActiveBar"
                          transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                          className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#D4A86A]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Editorial 12-Col Asymmetric Day Detail */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentDay.dayNumber}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                  className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start"
                >
                  {/* Left Sticky Atmospheric Editorial Plate */}
                  <aside className="lg:sticky lg:top-28 lg:col-span-5">
                    <div className="overflow-hidden border border-[#111110]/14 bg-white">
                      <div className="relative aspect-[4/3] overflow-hidden bg-[#0C0C0B] lg:aspect-[4/4.6]">
                        <PendingPhotoTag
                          label={`FOTO PROVISIONAL · Enviar foto real del Día 0${currentDay.dayNumber}`}
                          position="top-left"
                        />
                        <img
                          src={currentDay.image}
                          alt={currentDay.title[locale]}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0B]/85 via-[#0C0C0B]/15 to-transparent" />
                        <div className="absolute bottom-5 left-5 right-5 text-[#F6F2EA]">
                          <p className="text-xs font-medium text-[#EBD2A8]">
                            {currentDay.title[locale]}
                          </p>
                          <h3 className="mt-1 font-serif-editorial text-3xl leading-[1.06] sm:text-4xl">
                            {currentDay.theme[locale]}
                          </h3>
                        </div>
                      </div>

                      <div className="p-6">
                        <p className="text-[14.5px] leading-[1.68] text-[#2B2926]">
                          {currentDay.intro[locale]}
                        </p>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#111110]/10 pt-4 text-xs text-[#55534D]">
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#1D5E52]">
                            <Clock className="h-3.5 w-3.5" strokeWidth={1.7} />
                            {currentDay.hoursNote
                              ? currentDay.hoursNote[locale]
                              : `${currentDay.items[0]?.time} — ${currentDay.items[currentDay.items.length - 1]?.time}`}
                          </span>
                          <span className="tabular-nums-strict">
                            {currentDay.items.length}{' '}
                            {locale === 'es' ? 'actividades programadas' : 'scheduled sessions'}
                          </span>
                        </div>

                        {currentDay.optionalNote && (
                          <div className="mt-4 flex items-start gap-2.5 border border-[#D4A86A]/45 bg-[#FAF4E8] p-3.5 text-xs leading-relaxed text-[#4A3815]">
                            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9B7332]" strokeWidth={1.7} />
                            <span>{currentDay.optionalNote[locale]}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </aside>

                  {/* Right Structured Chronological Schedule Grouped by Time of Day */}
                  <div className="lg:col-span-7">
                    <div className="space-y-8">
                      {groupedPeriods.map(({ period, items }) => (
                        <div
                          key={period}
                          className="border border-[#111110]/12 bg-white p-6 sm:p-8"
                        >
                          <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1D5E52]">
                            {PERIOD_LABELS[period][locale]}
                          </h4>

                          <div className="mt-5 space-y-6">
                            {items.map((item, idx) => {
                              const linkedAct = item.activityId
                                ? activityById.get(item.activityId)
                                : undefined;

                              return (
                                <div
                                  key={`${currentDay.dayNumber}-${period}-${idx}`}
                                  className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-start sm:gap-5"
                                >
                                  <span className="pt-0.5 font-mono text-xs font-semibold text-[#9B7332] sm:col-span-3 tabular-nums-strict">
                                    {item.time}
                                  </span>

                                  <div className="min-w-0 sm:col-span-9">
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                      <p className="text-[15.5px] font-medium leading-snug text-[#111110]">
                                        {item.title[locale]}
                                      </p>
                                      {linkedAct && (
                                        <button
                                          type="button"
                                          onClick={() => setPreviewActivity(linkedAct)}
                                          className="inline-flex shrink-0 items-center gap-1.5 border border-[#111110]/18 bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-medium text-[#1D5E52] transition-colors hover:border-[#1D5E52] hover:bg-[#1D5E52] hover:text-[#F6F2EA] active:scale-[0.98] cursor-pointer"
                                        >
                                          <Eye className="h-3 w-3" strokeWidth={1.7} />
                                          <span>{locale === 'es' ? 'Ver ficha' : 'View dossier'}</span>
                                        </button>
                                      )}
                                    </div>
                                    {item.detail && (
                                      <p className="mt-1 text-sm leading-relaxed text-[#55534D]">
                                        {item.detail[locale]}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Day-to-Day Navigation Footer */}
                    <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#111110]/12 pt-6">
                      <button
                        type="button"
                        onClick={goPrevDay}
                        className="btn-editorial group inline-flex items-center gap-2 border border-[#111110]/18 bg-white px-4 py-2.5 text-xs font-medium text-[#111110] hover:border-[#0C0C0B] cursor-pointer"
                      >
                        <ArrowLeft
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
                          strokeWidth={1.7}
                        />
                        <span>
                          {locale === 'es'
                            ? `Día 0${selectedDay > 1 ? selectedDay - 1 : 5}`
                            : `Day 0${selectedDay > 1 ? selectedDay - 1 : 5}`}
                        </span>
                      </button>

                      <span className="text-xs font-medium text-[#55534D] tabular-nums-strict">
                        0{selectedDay} / 05
                      </span>

                      <button
                        type="button"
                        onClick={goNextDay}
                        className="btn-editorial group inline-flex items-center gap-2 bg-[#0C0C0B] px-4 py-2.5 text-xs font-medium text-[#F6F2EA] hover:bg-[#1D5E52] cursor-pointer"
                      >
                        <span>
                          {locale === 'es'
                            ? `Día 0${selectedDay < 5 ? selectedDay + 1 : 1}`
                            : `Day 0${selectedDay < 5 ? selectedDay + 1 : 1}`}
                        </span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                          strokeWidth={1.7}
                        />
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </>
          ) : (
            /* Full 5-Day Panorámica Overview */
            <div className="mt-10 space-y-6">
              {RETREAT_CONEXION_DAYS.map((day) => (
                <article
                  key={day.dayNumber}
                  className="grid grid-cols-1 gap-6 border border-[#111110]/14 bg-white p-6 lg:grid-cols-12 lg:p-8"
                >
                  <div className="lg:col-span-4">
                    <div className="aspect-[16/10] overflow-hidden bg-[#0C0C0B]">
                      <img
                        src={day.image}
                        alt={day.title[locale]}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="mt-4 text-xs font-semibold text-[#1D5E52] tabular-nums-strict">
                      {day.title[locale]}
                      {day.hoursNote ? ` · ${day.hoursNote[locale]}` : ''}
                    </p>
                    <h3 className="mt-1 font-serif-editorial text-3xl text-[#111110]">
                      {day.theme[locale]}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#55534D]">
                      {day.intro[locale]}
                    </p>
                  </div>

                  <div className="space-y-3.5 lg:col-span-8 lg:border-l lg:border-[#111110]/10 lg:pl-8">
                    {day.items.map((item, idx) => {
                      const linkedAct = item.activityId
                        ? activityById.get(item.activityId)
                        : undefined;
                      return (
                        <div
                          key={`${day.dayNumber}-${idx}`}
                          className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#111110]/8 pb-3 last:border-b-0 last:pb-0"
                        >
                          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                            <span className="w-20 shrink-0 font-mono text-xs font-semibold text-[#9B7332] tabular-nums-strict">
                              {item.time}
                            </span>
                            <span className="text-sm font-medium text-[#111110]">
                              {item.title[locale]}
                            </span>
                          </div>
                          {linkedAct && (
                            <button
                              type="button"
                              onClick={() => setPreviewActivity(linkedAct)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#1D5E52] underline underline-offset-4 hover:text-[#0C0C0B] cursor-pointer"
                            >
                              <Eye className="h-3 w-3" strokeWidth={1.7} />
                              <span>{locale === 'es' ? 'Ver ficha' : 'Dossier'}</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          3. INCLUSIONS, CONSCIOUS CUISINE & SAFETY PROTOCOL (BASALT)
         ==================================================================== */}
      <section className="obsidian-surface border-t border-[#F6F2EA]/12 py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            {/* Editorial Photo + Inclusions */}
            <div className="lg:col-span-7">
              <h2 className="font-serif-editorial text-[36px] font-normal leading-[1.05] text-[#F6F2EA] sm:text-[50px]">
                {locale === 'es'
                  ? 'Qué incluye tu estadía de 5 días'
                  : 'What your 5-day stay includes'}
              </h2>
              <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-[#F6F2EA]/72">
                {locale === 'es'
                  ? 'Alojamiento, alimentación consciente completa, talleres culinarios, circuitos térmicos, terapias individuales y salida cultural organizados en una sola agenda.'
                  : 'Lodging, full conscious dining, cooking workshops, thermal circuits, individual therapies, and cultural excursion organized in one seamless agenda.'}
              </p>

              <ul className="mt-8 space-y-3.5 text-sm leading-relaxed text-[#F6F2EA]/86">
                {(retreatPlan?.inclusions[locale] || []).map((inc, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 border-b border-[#F6F2EA]/10 pb-3.5 last:border-b-0"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D4A86A]" strokeWidth={1.8} />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Column: Conscious Food Photo + Optional Extras + Safety */}
            <div className="space-y-6 lg:col-span-5">
              <div className="overflow-hidden border border-[#F6F2EA]/14 bg-[#141413]">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <PendingPhotoTag
                    label="FOTO PROVISIONAL · Enviar foto real de cocina consciente y kombuchas"
                    position="top-left"
                  />
                  <img
                    src="/images/amas/conscious-dining-kombucha.webp"
                    alt={
                      locale === 'es'
                        ? 'Alimentación consciente y cata de kombuchas en Hotel Amas'
                        : 'Conscious dining and kombucha tasting at Hotel Amas'
                    }
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="font-serif-editorial text-2xl text-[#F6F2EA]">
                    {locale === 'es'
                      ? 'Terapias complementarias opcionales'
                      : 'Optional complementary therapies'}
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#F6F2EA]/78">
                    {OPTIONAL_RETREAT_EXTRAS.map((ex) => (
                      <li key={ex.id} className="flex items-start gap-2.5">
                        <Plus
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4A86A]"
                          strokeWidth={1.7}
                        />
                        <span>{ex.name[locale]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="border border-[#F6F2EA]/14 bg-[#141413] p-6">
                <div className="flex items-start gap-3 text-xs leading-relaxed text-[#F6F2EA]/74">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#D4A86A]" strokeWidth={1.7} />
                  <div>
                    <p className="font-medium text-[#F6F2EA]">
                      {locale === 'es'
                        ? 'Protocolo de seguridad y valoración médica'
                        : 'Safety protocol & medical screening'}
                    </p>
                    <p className="mt-1.5">{BRAND_QUOTES.protocolNotice[locale]}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ================================================================
              PRE-RESERVA: QUÉ LLEVAR, MEDIOS DE PAGO Y POLÍTICAS (PENDIENTE)
             ================================================================ */}
          <div className="mt-16 border-t border-[#F6F2EA]/14 pt-12">
            <PendingSectionNotice
              tone="dark"
              title="FALTA DEFINIR PARA CERRAR VENTAS EN ESTA PÁGINA (SOLO INFO DEL HOTEL)"
              items={[
                'Tarifa oficial en COP por persona (y si cambia entre habitación sencilla o doble) + tarifas de terapias opcionales (sueros, luz infrarroja extra, masaje adicional).',
                'Lista oficial de qué debe llevar el huésped (traje de baño, ropa cómoda para yoga y caminatas, abrigo, sandalias antideslizantes, etc.).',
                'Medios de pago aceptados (Nequi, transferencia Bancolombia, tarjeta, datáfono) y porcentaje de anticipo para confirmar cupo.',
                'Políticas claras de cancelación, reprogramación, niños, mascotas, parqueadero y habitaciones reales.',
              ]}
            />
          </div>

          {/* Closing Conversion Strip */}
          <MotionReveal className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-[#F6F2EA]/14 pt-10 sm:flex-row sm:items-center">
            <div>
              <p className="font-serif-editorial text-2xl text-[#F6F2EA] sm:text-3xl">
                {BRAND_QUOTES.tagline[locale]}
              </p>
              <p className="mt-1 text-xs text-[#F6F2EA]/62">
                {locale === 'es'
                  ? '¿Prefieres reservar solo algunas terapias por separado? Explora nuestros 22 servicios adicionales.'
                  : 'Prefer to book select therapies individually? Explore all 22 add-on services.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <LuxuryButton
                variant="gold"
                size="md"
                onClick={() => openBooking({ kind: 'plan', id: 'retiro-conexion-renueva', adults: 1 })}
              >
                {locale === 'es' ? 'Solicitar cupo' : 'Request spot'}
              </LuxuryButton>
              <LuxuryButton href="/actividades" variant="outline-light" size="md">
                {locale === 'es' ? 'Ver servicios adicionales' : 'Explore add-on services'}
              </LuxuryButton>
            </div>
          </MotionReveal>
        </div>
      </section>

      <ActivityDetailModal
        activity={previewActivity}
        list={retreatLinkedActivities}
        onClose={() => setPreviewActivity(null)}
        onSelect={(next) => setPreviewActivity(next)}
      />
    </div>
  );
}
