'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Calendar, Clock, Eye, Users } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { RETREAT_CONEXION_DAYS, RETREAT_CYCLES } from '@/data/seed';
import { formatEventDisplayDate, formatMoney } from '@/lib/format';
import { LuxuryButton } from '@/components/LuxuryButton';
import { RevealImage } from '@/components/RevealImage';
import { ActivityDetailModal } from '@/components/ActivityDetailModal';
import {
  PendingInlineText,
  PendingPhotoTag,
  PendingSectionNotice,
} from '@/components/ClientPendingMarker';
import {
  EASE_LUXURY,
  EASE_OUT,
  HorizontalRuleReveal,
  MotionLineReveal,
  MotionReveal,
  MotionStagger,
  MotionStaggerItem,
  ParallaxPhoto,
  SPRING_SNAPPY,
} from '@/components/MotionPrimitives';
import type { Activity } from '@/types/amas';

const HERO_SCENES = [
  {
    src: '/images/amas/hero-sanctuary-lake.webp',
    esLabel: 'El Lago',
    enLabel: 'The Lake',
    esAlt: 'Hotel Amas frente al lago al amanecer',
    enAlt: 'Hotel Amas beside the mountain lake at dawn',
  },
  {
    src: '/images/amas/thermal-hydro-float.webp',
    esLabel: 'Termales',
    enLabel: 'Thermal Pools',
    esAlt: 'Piscinas termales y terapia de flote en Hotel Amas',
    enAlt: 'Thermal pools and float therapy at Hotel Amas',
  },
  {
    src: '/images/amas/ice-contrast-therapy.webp',
    esLabel: 'Contraste',
    enLabel: 'Contrast',
    esAlt: 'Terapia de contraste frío y calor en Hotel Amas',
    enAlt: 'Cold and heat contrast therapy at Hotel Amas',
  },
];

const CURATED_ACTIVITY_IDS = [
  'act-termales-hidropresion',
  'act-jacuzzi-infusion',
  'act-hielo-estandar',
  'act-alphabiotismo',
  'act-terapia-ntc',
  'act-masaje-deportivo',
];

export function HomeFlagship() {
  const { locale, currency, plans, activities, events, settings, openBooking } = useStore();
  const reduceMotion = useReducedMotion();

  const [activeScene, setActiveScene] = useState(0);
  const [hoveredActivityId, setHoveredActivityId] = useState<string>(CURATED_ACTIVITY_IDS[0]);
  const [previewActivity, setPreviewActivity] = useState<Activity | null>(null);

  const retreatPlan = useMemo(
    () => plans.find((p) => p.id === 'retiro-conexion-renueva') || plans[0],
    [plans]
  );

  const curatedActivities = useMemo(() => {
    const active = activities.filter((a) => a.active);
    const picked = CURATED_ACTIVITY_IDS.map((id) => active.find((a) => a.id === id)).filter(
      (a): a is Activity => Boolean(a)
    );
    return picked.length >= 4 ? picked : active.slice(0, 6);
  }, [activities]);

  const activePreviewCard =
    curatedActivities.find((a) => a.id === hoveredActivityId) || curatedActivities[0];

  const publishedEvents = events.filter((e) => e.status !== 'draft').slice(0, 3);
  const currentHero = HERO_SCENES[activeScene];

  return (
    <div className="bg-[#0C0C0B] text-[#F6F2EA]">
      {/* ====================================================================
          1. EDITORIAL PHOTO HERO — CLEAN, DIRECT, CONCRETE FACTS
         ==================================================================== */}
      <section className="relative flex min-h-[96svh] w-full flex-col justify-end overflow-hidden bg-[#0C0C0B]">
        <div className="absolute inset-0 z-0">
          <AnimatePresence initial={false}>
            <motion.img
              key={currentHero.src}
              src={currentHero.src}
              alt={locale === 'es' ? currentHero.esAlt : currentHero.enAlt}
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.78, ease: EASE_LUXURY }}
              className="absolute inset-0 h-full w-full object-cover object-center"
              fetchPriority="high"
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-b from-[#0C0C0B]/68 via-[#0C0C0B]/28 to-[#0C0C0B]/94" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0C0C0B]/80 via-[#0C0C0B]/35 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-20 pt-36 sm:px-10 sm:pb-24">
          <div className="mb-5">
            <PendingPhotoTag
              label={`FOTO PROVISIONAL · Enviar foto real de día (${currentHero.esLabel}) en horizontal`}
              position="inline"
            />
          </div>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-9">
              <h1 className="font-serif-editorial text-[42px] min-[400px]:text-[48px] font-normal leading-[0.98] tracking-[-0.03em] text-[#F6F2EA] sm:text-[72px] lg:text-[92px] text-balance">
                <MotionLineReveal delay={0.04}>Hotel Amas</MotionLineReveal>
                <MotionLineReveal delay={0.14} className="mt-1 italic text-[#EBD2A8]">
                  {locale === 'es'
                    ? 'Aguas termales, contraste y cinco días de descanso.'
                    : 'Thermal waters, cold contrast, and five days of rest.'}
                </MotionLineReveal>
              </h1>

              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.62, delay: 0.24, ease: EASE_OUT }}
                className="mt-6 max-w-[58ch] text-[15.5px] leading-[1.68] text-[#F6F2EA]/84 sm:text-[17px]"
              >
                {locale === 'es'
                  ? 'Experiencia de Conexión de cinco días y cuatro noches con ingresos semanales, más 22 servicios adicionales que también se reservan por turno individual.'
                  : 'A five-day, four-night Connection Experience running on three weekly cycles, alongside 22 add-on services available to book individually.'}
              </motion.p>

              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.56, delay: 0.34, ease: EASE_OUT }}
                className="mt-8 flex flex-wrap items-center gap-3.5"
              >
                <LuxuryButton href="/retiro-conexion" variant="gold" size="lg">
                  {locale === 'es' ? 'Ver Experiencia de Conexión' : 'Explore 5D Experience'}
                </LuxuryButton>
                <LuxuryButton href="/actividades" variant="outline-light" size="lg">
                  {locale === 'es'
                    ? `Servicios adicionales (${activities.length})`
                    : `Add-on services (${activities.length})`}
                </LuxuryButton>
              </motion.div>
            </div>

            {/* Quiet Scene Switcher — manual, smooth shared-layout pill */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.38, ease: EASE_OUT }}
              className="flex flex-col items-start gap-3 lg:col-span-3 lg:items-end"
            >
              <div className="flex items-center gap-1 border border-[#F6F2EA]/18 bg-[#0C0C0B]/70 p-1 backdrop-blur-md">
                {HERO_SCENES.map((scene, idx) => {
                  const active = idx === activeScene;
                  return (
                    <button
                      key={scene.src}
                      type="button"
                      onClick={() => setActiveScene(idx)}
                      className={`btn-press relative px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        active ? 'text-[#0C0C0B]' : 'text-[#F6F2EA]/72 hover:text-[#F6F2EA]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="heroScenePill"
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 bg-[#D4A86A]"
                        />
                      )}
                      <span className="relative z-10">
                        {locale === 'es' ? scene.esLabel : scene.enLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>

          {/* Grounded Operational Strip */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.44, ease: EASE_OUT }}
            className="mt-12 grid grid-cols-1 gap-4 border-t border-[#F6F2EA]/16 pt-6 text-xs text-[#F6F2EA]/76 sm:grid-cols-3"
          >
            <div className="flex items-center gap-2.5">
              <Calendar className="h-4 w-4 shrink-0 text-[#D4A86A]" strokeWidth={1.6} />
              <span>
                {locale === 'es'
                  ? 'Ciclos 5D/4N: Lun a vie, mar a sáb y jue a lun'
                  : '5D/4N cycles: Mon–Fri, Tue–Sat & Thu–Mon'}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Users className="h-4 w-4 shrink-0 text-[#D4A86A]" strokeWidth={1.6} />
              <span>
                {locale === 'es'
                  ? 'Piscinas termales (24 pax), 5 jacuzzis y sauna (15 pax)'
                  : 'Thermal pools (24 pax), 5 jacuzzis & sauna (15 pax)'}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0 text-[#D4A86A]" strokeWidth={1.6} />
              <span>
                {locale === 'es'
                  ? 'Masajes de 50 min y turco disponibles sábados y domingos'
                  : '50-min massages & steam chamber Saturdays & Sundays'}
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ====================================================================
          2. OFFICIAL 5-DAY RETREAT EDITORIAL SPREAD (MINERAL BONE)
         ==================================================================== */}
      {retreatPlan && (
        <section className="bg-[#F6F2EA] py-20 text-[#111110] sm:py-28">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
              {/* Left Photograph */}
              <div className="relative lg:col-span-5">
                <PendingPhotoTag
                  label="FOTO PROVISIONAL · Enviar foto real vertical de Hotel Amas / Experiencia 5D"
                  position="top-left"
                />
                <Link href="/retiro-conexion" className="block">
                  <RevealImage
                    src={retreatPlan.image}
                    alt={retreatPlan.name[locale]}
                    className="aspect-[4/5] w-full"
                    cursorLabel={locale === 'es' ? 'Ver 5 días' : 'See 5 days'}
                  />
                </Link>
              </div>

              {/* Right Program Architecture */}
              <MotionReveal className="lg:col-span-7">
                <div className="flex flex-wrap items-baseline justify-between gap-4 pb-6">
                  <div>
                    <h2 className="font-serif-editorial text-[38px] font-normal leading-[1.02] tracking-[-0.025em] text-[#111110] sm:text-[56px]">
                      {retreatPlan.name[locale]}
                    </h2>
                    <p className="mt-2 text-sm text-[#55534D]">
                      {retreatPlan.duration[locale]} · Check-in 2:00 p. m. / Check-out 12:00 m.
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    {retreatPlan.priceCop !== null && retreatPlan.priceCop > 0 ? (
                      <>
                        <p className="text-base font-semibold text-[#1D5E52] tabular-nums-strict">
                          {formatMoney(retreatPlan.priceCop, currency, settings.copPerUsd, locale)}
                        </p>
                        <p className="text-xs text-[#55534D]">{retreatPlan.priceUnit[locale]}</p>
                      </>
                    ) : (
                      <PendingInlineText text="FALTA TARIFA OFICIAL (COP)" />
                    )}
                  </div>
                </div>
                <HorizontalRuleReveal className="bg-[#111110]/14" />

                <p className="mt-6 max-w-[64ch] text-[15.5px] leading-[1.68] text-[#2B2926]">
                  {locale === 'es'
                    ? 'Cinco jornadas estructuradas con hospedaje de cuatro noches, alimentación saludable completa, circuitos de frío y calor, terapias individuales, talleres de cocina consciente y salida cultural a Guatavita y la Catedral de Sal.'
                    : 'Five structured days covering four nights of lodging, wholesome meals, cold and heat circuits, individual therapies, two cooking classes, and an excursion to Guatavita and the Salt Cathedral.'}
                </p>

                {/* 5-Day Progression Index */}
                <MotionStagger
                  stagger={0.05}
                  className="mt-8 divide-y divide-[#111110]/10 border-y border-[#111110]/12"
                >
                  {RETREAT_CONEXION_DAYS.map((day) => (
                    <MotionStaggerItem key={day.dayNumber}>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3.5">
                        <div className="flex items-baseline gap-4">
                          <span className="font-mono text-xs font-semibold text-[#1D5E52] tabular-nums-strict">
                            0{day.dayNumber}
                          </span>
                          <span className="font-serif-editorial text-2xl text-[#111110]">
                            {day.title[locale].replace(/^D[IÍ]A \d · |^DAY \d · /i, '')}
                          </span>
                        </div>
                        <span className="text-xs text-[#55534D]">{day.theme[locale]}</span>
                      </div>
                    </MotionStaggerItem>
                  ))}
                </MotionStagger>

                {/* 3 Weekly Cycles */}
                <div className="mt-6 flex flex-wrap gap-2">
                  {RETREAT_CYCLES.map((c) => (
                    <span
                      key={c.es}
                      className="border border-[#111110]/16 bg-white px-3 py-1.5 text-xs text-[#2B2926]"
                    >
                      {c[locale]}
                    </span>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <LuxuryButton
                    variant="primary"
                    size="md"
                    onClick={() =>
                      openBooking({
                        kind: 'plan',
                        id: retreatPlan.id,
                        adults: retreatPlan.defaultGuests,
                      })
                    }
                  >
                    {locale === 'es' ? 'Solicitar cupo' : 'Request spot'}
                  </LuxuryButton>
                  <Link
                    href="/retiro-conexion"
                    className="btn-editorial group inline-flex items-center gap-1.5 border border-[#111110]/20 bg-white px-5 py-3 text-xs font-medium text-[#111110] hover:border-[#0C0C0B]"
                  >
                    <span>
                      {locale === 'es' ? 'Ver cronograma hora por hora' : 'View hourly schedule'}
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                      strokeWidth={1.7}
                    />
                  </Link>
                </div>

                {/* Honest Note About Upcoming Shorter Plans */}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#111110]/12 pt-5 text-xs text-[#55534D]">
                  <span>
                    {locale === 'es'
                      ? 'Próximamente habilitaremos planes de menor duración en la sección Planes.'
                      : 'Shorter stay plans will be added soon under Plans.'}
                  </span>
                  <Link
                    href="/planes"
                    className="link-underline font-medium text-[#1D5E52] hover:text-[#111110]"
                  >
                    {locale === 'es' ? 'Ir a Planes' : 'Go to Plans'}
                  </Link>
                </div>
              </MotionReveal>
            </div>
          </div>
        </section>
      )}

      {/* ====================================================================
          2B. ALOJAMIENTO Y HABITACIONES (ESPACIO ESENCIAL PARA VENDER 4 NOCHES)
         ==================================================================== */}
      <section className="border-t border-[#111110]/12 bg-[#FAF8F4] py-20 text-[#111110] sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
          <div className="flex flex-col gap-4 pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-serif-editorial text-[34px] font-normal leading-[1.04] tracking-[-0.02em] text-[#111110] sm:text-[50px]">
                {locale === 'es' ? 'Alojamiento y habitaciones' : 'Rooms & accommodation'}
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#55534D]">
                {locale === 'es'
                  ? 'Espacio clave para que el huésped conozca dónde descansará durante las 4 noches de su estadía.'
                  : 'Dedicated space showing where guests rest across their 4-night stay.'}
              </p>
            </div>
            <PendingInlineText text="SECCIÓN PENDIENTE DE FOTOS E INFO REAL" />
          </div>

          <PendingSectionNotice
            title="FALTA INFORMACIÓN DEL CLIENTE PARA ESTA SECCIÓN (IMPRESCINDIBLE PARA VENDER HOSPEDAJE)"
            items={[
              'Tipos de habitación disponibles (ej. Sencilla, Doble, Suite o Cabaña) y nombre de cada categoría.',
              '3 a 4 fotos reales con luz de día de cada habitación, baño y vista exterior.',
              'Capacidad por habitación, tipo de cama y amenidades incluidas (Wi-Fi, agua caliente, balcón, etc.).',
              'Confirmar si las tarifas de la Experiencia de Conexión varían según acomodación sencilla o doble.',
            ]}
          />

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                title: 'Categoría 1 · Ej. Habitación Estándar',
                detail: 'Falta foto real de habitación + cama + baño y capacidad máxima.',
              },
              {
                title: 'Categoría 2 · Ej. Habitación Doble / Pareja',
                detail: 'Falta foto real con luz de día + amenidades incluidas.',
              },
              {
                title: 'Categoría 3 · Ej. Suite / Cabaña (si aplica)',
                detail: 'Falta foto real + diferencia frente a las demás habitaciones.',
              },
            ].map((room) => (
              <div
                key={room.title}
                className="flex flex-col justify-between border-2 border-dashed border-[#DC2626]/55 bg-white p-6"
              >
                <div>
                  <div className="flex aspect-[16/10] items-center justify-center border border-dashed border-[#DC2626]/50 bg-[#FEF2F2] p-4 text-center">
                    <span className="text-xs font-bold uppercase tracking-[0.06em] text-[#B91C1C]">
                      Espacio reservado para foto real de habitación
                    </span>
                  </div>
                  <h3 className="mt-4 font-serif-editorial text-2xl text-[#111110]">
                    {room.title}
                  </h3>
                  <p className="mt-2 text-xs font-semibold leading-relaxed text-[#B91C1C]">
                    {room.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          3. INTERACTIVE STANDALONE ACTIVITIES INDEX (BASALT)
         ==================================================================== */}
      <section className="bg-[#0C0C0B] py-20 text-[#F6F2EA] sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
          <div className="flex flex-col gap-6 border-b border-[#F6F2EA]/14 pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-serif-editorial text-[36px] font-normal leading-[1.02] tracking-[-0.02em] text-[#F6F2EA] sm:text-[54px]">
                {locale === 'es'
                  ? `Servicios adicionales (${activities.length})`
                  : `Add-on services (${activities.length})`}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#F6F2EA]/72">
                {locale === 'es'
                  ? 'Organizados en cuatro colecciones para encontrar y reservar cada terapia por turno sin complicaciones.'
                  : 'Organized into four clear collections so you can find and book any therapy by shift in seconds.'}
              </p>
            </div>
            <LuxuryButton href="/actividades" variant="gold" size="md">
              {locale === 'es'
                ? 'Explorar catálogo completo'
                : 'Browse full catalog'}
            </LuxuryButton>
          </div>

          {/* 4-Collection Quick Access Strip */}
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { id: 'aguas_contraste', num: '01', es: 'Aguas y Contraste', en: 'Thermal & Contrast', count: 6 },
              { id: 'terapias', num: '02', es: 'Terapias y Equipos', en: 'Therapies & Equipment', count: 6 },
              { id: 'masajes_facial', num: '03', es: 'Masajes y Facial', en: 'Massages & Facial', count: 5 },
              { id: 'movimiento_verde', num: '04', es: 'Movimiento y Naturaleza', en: 'Movement & Nature', count: 5 },
            ].map((col) => (
              <Link
                key={col.id}
                href={`/actividades?cat=${col.id}`}
                className="btn-editorial group flex items-center justify-between gap-3 border border-[#F6F2EA]/14 bg-[#141413] px-4 py-3.5 hover:border-[#D4A86A]"
              >
                <div>
                  <span className="font-mono text-[11px] text-[#D4A86A] tabular-nums-strict">
                    {col.num} · {col.count}
                  </span>
                  <p className="mt-0.5 font-serif-editorial text-xl text-[#F6F2EA] group-hover:text-[#EBD2A8] transition-colors">
                    {locale === 'es' ? col.es : col.en}
                  </p>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[#F6F2EA]/45 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#EBD2A8]"
                  strokeWidth={1.6}
                />
              </Link>
            ))}
          </div>

          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* Left Live Preview Photograph */}
            {activePreviewCard && (
              <div className="lg:sticky lg:top-28 lg:col-span-5">
                <button
                  type="button"
                  onClick={() => setPreviewActivity(activePreviewCard)}
                  className="group relative block aspect-[4/3.2] w-full overflow-hidden border border-[#F6F2EA]/14 bg-[#141413] text-left cursor-pointer"
                >
                  <PendingPhotoTag
                    label={`FOTO PROVISIONAL · Enviar foto real de ${activePreviewCard.name.es}`}
                    position="top-left"
                  />
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activePreviewCard.id}
                      src={activePreviewCard.image}
                      alt={activePreviewCard.name[locale]}
                      initial={reduceMotion ? { opacity: 1 } : { opacity: 0.4, scale: 1.02 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.4 }}
                      transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                      className="h-full w-full object-cover"
                    />
                  </AnimatePresence>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0B]/90 via-[#0C0C0B]/20 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5">
                    <p className="text-xs text-[#EBD2A8]">
                      {activePreviewCard.capacityLabel[locale]} · {activePreviewCard.duration[locale]}
                    </p>
                    <p className="mt-1 font-serif-editorial text-3xl leading-tight text-[#F6F2EA]">
                      {activePreviewCard.name[locale]}
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#F6F2EA]/78">
                      {activePreviewCard.shortDesc[locale]}
                    </p>
                  </div>
                </button>
              </div>
            )}

            {/* Right Clean Tabular Activity List */}
            <MotionStagger
              stagger={0.045}
              className="divide-y divide-[#F6F2EA]/12 border-y border-[#F6F2EA]/12 lg:col-span-7"
            >
              {curatedActivities.map((act) => {
                const isSelected = activePreviewCard?.id === act.id;
                return (
                  <MotionStaggerItem key={act.id}>
                    <div
                      onMouseEnter={() => setHoveredActivityId(act.id)}
                      onFocus={() => setHoveredActivityId(act.id)}
                      onClick={() => setHoveredActivityId(act.id)}
                      className="relative flex flex-col justify-between gap-4 px-3 py-5 transition-colors duration-200 sm:flex-row sm:items-center"
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="homeActiveActivityRow"
                          transition={SPRING_SNAPPY}
                          className="pointer-events-none absolute inset-0 border-l-2 border-[#D4A86A] bg-[#141413]"
                          aria-hidden="true"
                        />
                      )}
                      <div className="relative z-10 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewActivity(act);
                          }}
                          className="text-left cursor-pointer"
                        >
                          <h3 className="font-serif-editorial text-2xl text-[#F6F2EA] hover:text-[#EBD2A8] transition-colors sm:text-[28px]">
                            {act.name[locale]}
                          </h3>
                        </button>
                        <p className="mt-1 text-xs text-[#F6F2EA]/64">
                          {act.capacityLabel[locale]} · {act.duration[locale]} · {act.schedule[locale]}
                        </p>
                      </div>

                      <div className="relative z-10 flex shrink-0 items-center gap-2.5">
                        {act.priceCop !== null && act.priceCop > 0 ? (
                          <span className="mr-1 hidden text-xs font-medium text-[#EBD2A8] tabular-nums-strict md:inline">
                            {formatMoney(act.priceCop, currency, settings.copPerUsd, locale)}
                          </span>
                        ) : (
                          <PendingInlineText
                            text="FALTA TARIFA"
                            tone="dark"
                            className="mr-1 hidden md:inline-flex"
                          />
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewActivity(act);
                          }}
                          className="btn-editorial inline-flex items-center gap-1.5 border border-[#F6F2EA]/22 px-3 py-2 text-xs font-medium text-[#F6F2EA]/88 hover:border-[#EBD2A8] hover:text-[#EBD2A8] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" strokeWidth={1.6} />
                          <span>{locale === 'es' ? 'Ver ficha' : 'Dossier'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openBooking({ kind: 'activity', id: act.id, adults: 1 });
                          }}
                          className="btn-editorial bg-[#D4A86A] px-3.5 py-2 text-xs font-semibold text-[#0C0C0B] hover:bg-[#EBD2A8] cursor-pointer"
                        >
                          {locale === 'es' ? 'Reservar' : 'Book'}
                        </button>
                      </div>
                    </div>
                  </MotionStaggerItem>
                );
              })}
            </MotionStagger>
          </div>
        </div>
      </section>

      {/* ====================================================================
          4. GREEN ZONES & CONSCIOUS DINING — TWO-PHOTO EDITORIAL SPREAD
         ==================================================================== */}
      <section className="bg-[#F6F2EA] py-20 text-[#111110] sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <MotionReveal className="lg:col-span-5">
              <h2 className="font-serif-editorial text-[36px] font-normal leading-[1.04] tracking-[-0.02em] text-[#111110] sm:text-[50px]">
                {locale === 'es'
                  ? 'Zonas verdes y cocina consciente'
                  : 'Green zones and conscious dining'}
              </h2>
              <p className="mt-4 text-[15px] leading-[1.68] text-[#2B2926]">
                {locale === 'es'
                  ? 'Además del circuito térmico, el hotel integra caminatas guiadas junto a la represa para hasta 25 personas, sesiones de meditación y respiración de 1 hora 15 minutos, baño de sonido, círculo de fuego nocturno, dos talleres de cocina consciente y cata de kombuchas.'
                  : 'Beyond the thermal circuit, the grounds host reservoir walks for up to 25 guests, 75-minute breathwork and meditation sessions, sound baths, evening fire circles, two cooking classes, and kombucha tastings.'}
              </p>

              <div className="mt-8">
                <Link
                  href="/experiencias-verdes"
                  className="btn-editorial group inline-flex items-center gap-2 border border-[#111110] bg-[#0C0C0B] px-5 py-3 text-xs font-medium text-[#F6F2EA] hover:bg-[#1D5E52] hover:border-[#1D5E52]"
                >
                  <span>
                    {locale === 'es' ? 'Ver experiencias verdes' : 'Explore green zone experiences'}
                  </span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.7}
                  />
                </Link>
              </div>
            </MotionReveal>

            <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 lg:col-span-7">
              <div className="relative">
                <PendingPhotoTag
                  label="FOTO PROVISIONAL · Foto real de cocina consciente y kombuchas"
                  position="top-left"
                />
                <ParallaxPhoto
                  src="/images/amas/conscious-dining-kombucha.webp"
                  alt={
                    locale === 'es'
                      ? 'Talleres de cocina consciente y cata de kombuchas en Hotel Amas'
                      : 'Conscious cooking workshops and kombucha tasting at Hotel Amas'
                  }
                  offset={14}
                  className="aspect-[4/5] w-full border border-[#111110]/12 bg-white"
                />
              </div>
              <div className="relative sm:mt-10">
                <PendingPhotoTag
                  label="FOTO PROVISIONAL · Foto real de represa, caminatas y fogata"
                  position="top-left"
                />
                <ParallaxPhoto
                  src="/images/amas/forest-walk-firepit.webp"
                  alt={
                    locale === 'es'
                      ? 'Caminatas junto a la represa y fogata nocturna en Hotel Amas'
                      : 'Reservoir walks and evening firepit at Hotel Amas'
                  }
                  offset={20}
                  className="aspect-[4/5] w-full border border-[#111110]/12 bg-white"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          4B. PRUEBA SOCIAL — TESTIMONIOS Y RESEÑAS REALES (CLAVE PARA VENDER)
         ==================================================================== */}
      <section className="border-t border-[#111110]/12 bg-white py-20 text-[#111110] sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
          <div className="flex flex-col gap-4 pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-serif-editorial text-[34px] font-normal leading-[1.04] tracking-[-0.02em] text-[#111110] sm:text-[48px]">
                {locale === 'es'
                  ? 'Opiniones reales de huéspedes'
                  : 'Real guest reviews'}
              </h2>
              <p className="mt-2 text-sm text-[#55534D]">
                {locale === 'es'
                  ? 'Las reseñas verificadas son uno de los factores que más aumentan la confianza antes de reservar.'
                  : 'Verified guest stories build trust before booking.'}
              </p>
            </div>
            <PendingInlineText text="FALTA INFORMACIÓN DEL CLIENTE" />
          </div>

          <PendingSectionNotice
            title="FALTA ENTREGAR TESTIMONIOS REALES Y ENLACE DE GOOGLE REVIEWS"
            items={[
              'Enviar 3 a 5 comentarios reales de clientes (nombre, ciudad opcional y qué experiencia vivieron en Hotel Amas).',
              'Compartir el enlace oficial de la ficha de Google Maps / Google Reviews para enlazar la calificación real.',
              'Opcional: 1 o 2 fotos reales de huéspedes o grupos disfrutando las zonas (con su permiso).',
            ]}
          />

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="border-2 border-dashed border-[#DC2626]/45 bg-[#FEF2F2]/50 p-6"
              >
                <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#B91C1C]">
                  Testimonio real #{slot} — Pendiente
                </p>
                <p className="mt-3 text-sm italic leading-relaxed text-[#7F1D1D]">
                  &ldquo;Aquí irá el comentario real de un huésped contando su experiencia en los
                  termales, terapias o los 5 días de estadía.&rdquo;
                </p>
                <p className="mt-4 text-xs font-semibold text-[#991B1B]">
                  — Nombre real del huésped · Experiencia vivida
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          5. PUBLISHED EVENTS (IF ANY) + DIRECT CLOSING BAND
         ==================================================================== */}
      {publishedEvents.length > 0 && (
        <section className="border-t border-[#F6F2EA]/12 bg-[#0C0C0B] py-20 sm:py-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
            <div className="flex flex-col gap-6 border-b border-[#F6F2EA]/14 pb-8 lg:flex-row lg:items-end lg:justify-between">
              <h2 className="font-serif-editorial text-[34px] font-normal leading-[1.04] text-[#F6F2EA] sm:text-[48px]">
                {locale === 'es' ? 'Próximas sesiones grupales' : 'Upcoming group sessions'}
              </h2>
              <LuxuryButton href="/eventos" variant="outline-light" size="md">
                {locale === 'es' ? 'Ver agenda completa' : 'View full calendar'}
              </LuxuryButton>
            </div>

            <div className="divide-y divide-[#F6F2EA]/12">
              {publishedEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="grid grid-cols-1 items-center gap-6 py-7 lg:grid-cols-12"
                >
                  <div className="lg:col-span-3">
                    <p className="text-xs font-medium text-[#D4A86A]">
                      {ev.type === 'recurring'
                        ? ev.recurrenceLabel[locale]
                        : formatEventDisplayDate(ev, locale)}
                    </p>
                    <p className="mt-1 text-xs text-[#F6F2EA]/58">{ev.timeRange[locale]}</p>
                  </div>
                  <div className="lg:col-span-5">
                    <h3 className="font-serif-editorial text-3xl text-[#F6F2EA]">
                      {ev.title[locale]}
                    </h3>
                    <p className="mt-1 text-sm text-[#F6F2EA]/70">{ev.subtitle[locale]}</p>
                  </div>
                  <div className="flex items-center justify-between gap-4 lg:col-span-4 lg:justify-end">
                    {ev.priceCop !== null && ev.priceCop > 0 ? (
                      <span className="font-serif-editorial text-xl text-[#EBD2A8] tabular-nums-strict">
                        {formatMoney(ev.priceCop, currency, settings.copPerUsd, locale)}
                      </span>
                    ) : (
                      <PendingInlineText text="FALTA TARIFA" tone="dark" />
                    )}
                    <LuxuryButton
                      variant="gold"
                      size="sm"
                      onClick={() => openBooking({ kind: 'event', id: ev.id, adults: 1 })}
                    >
                      {locale === 'es' ? 'Apartar cupo' : 'Reserve spot'}
                    </LuxuryButton>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Grounded Direct Footer CTA */}
      <section className="border-t border-[#F6F2EA]/12 bg-[#141413] py-20 sm:py-24">
        <MotionReveal className="mx-auto max-w-[1440px] px-5 sm:px-10">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="font-serif-editorial text-[34px] font-normal leading-[1.06] text-[#F6F2EA] sm:text-[48px]">
                {locale === 'es'
                  ? 'Programa tu estadía o tu turno en Hotel Amas.'
                  : 'Schedule your stay or therapy slot at Hotel Amas.'}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#F6F2EA]/72">
                {settings.contactHours[locale]}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <LuxuryButton
                variant="gold"
                size="lg"
                onClick={() =>
                  openBooking({ kind: 'plan', id: 'retiro-conexion-renueva', adults: 1 })
                }
              >
                {locale === 'es' ? 'Solicitar cupo' : 'Request spot'}
              </LuxuryButton>
              <LuxuryButton href="/contacto" variant="outline-light" size="lg">
                {locale === 'es' ? 'Contacto y protocolos' : 'Contact & protocols'}
              </LuxuryButton>
            </div>
          </div>
        </MotionReveal>
      </section>

      <ActivityDetailModal
        activity={previewActivity}
        list={curatedActivities}
        onClose={() => setPreviewActivity(null)}
        onSelect={(next) => setPreviewActivity(next)}
      />
    </div>
  );
}
