'use client';

import React, { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useDragControls, useReducedMotion, type PanInfo } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Info,
  MessageCircle,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { BRAND_QUOTES, RETREAT_CONEXION_DAYS } from '@/data/seed';
import { buildWhatsAppUrl, formatMoney } from '@/lib/format';
import type { Activity, ActivityCategory } from '@/types/amas';

interface ActivityDetailModalProps {
  activity: Activity | null;
  list?: Activity[];
  onClose: () => void;
  onSelect?: (next: Activity) => void;
}

const CATEGORY_LABELS: Record<ActivityCategory, { es: string; en: string }> = {
  aguas_contraste: { es: 'Aguas & Contraste', en: 'Thermal & Contrast' },
  terapias: { es: 'Terapias & Equipos', en: 'Holistic & Clinical' },
  masajes_facial: { es: 'Masajes & Facial', en: 'Massages & Facial' },
  movimiento_verde: { es: 'Movimiento & Zonas Verdes', en: 'Movement & Green Zones' },
};

const DAY_NAMES_ES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const DAY_NAMES_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function ActivityDetailModal({
  activity,
  list,
  onClose,
  onSelect,
}: ActivityDetailModalProps) {
  const { locale, currency, settings, openBooking } = useStore();
  const reduceMotion = useReducedMotion();
  const dragControls = useDragControls();

  const handleMobileDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 90 || info.velocity.y > 420) {
      onClose();
    }
  };

  const currentIndex = useMemo(() => {
    if (!activity || !list || list.length <= 1) return -1;
    return list.findIndex((a) => a.id === activity.id);
  }, [activity, list]);

  const prevActivity =
    currentIndex >= 0 && list && list.length > 1
      ? list[(currentIndex - 1 + list.length) % list.length]
      : null;
  const nextActivity =
    currentIndex >= 0 && list && list.length > 1
      ? list[(currentIndex + 1) % list.length]
      : null;

  // Compute exact days in the 5-day retreat where this activity appears
  const retreatDaysIncluded = useMemo(() => {
    if (!activity) return [];
    return RETREAT_CONEXION_DAYS.filter((day) =>
      day.items.some((it) => it.activityId === activity.id)
    );
  }, [activity]);

  // Body scroll lock & keyboard shortcuts (Escape, Left/Right arrows)
  useEffect(() => {
    if (!activity) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft' && prevActivity && onSelect) {
        e.preventDefault();
        onSelect(prevActivity);
      } else if (e.key === 'ArrowRight' && nextActivity && onSelect) {
        e.preventDefault();
        onSelect(nextActivity);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activity, onClose, onSelect, prevActivity, nextActivity]);

  const handleBookNow = () => {
    if (!activity) return;
    const id = activity.id;
    onClose();
    openBooking({ kind: 'activity', id, adults: 1 });
  };

  const waHref = activity
    ? buildWhatsAppUrl(
        settings.contactWhatsapp,
        locale === 'es'
          ? `Hola Hotel Amas, quiero consultar disponibilidad y tarifa para la actividad "${activity.name.es}".`
          : `Hello Hotel Amas, I would like to inquire about availability and rates for "${activity.name.en}".`
      )
    : '/contacto';

  const isExternalWa = waHref.startsWith('http');

  const allowedDayLabels =
    activity?.allowedDays && activity.allowedDays.length > 0
      ? [...activity.allowedDays]
          .sort((a, b) => (a === 0 ? 7 : a) - (b === 0 ? 7 : b))
          .map((d) => (locale === 'es' ? DAY_NAMES_ES[d] : DAY_NAMES_EN[d]))
      : null;

  return (
    <AnimatePresence>
      {activity && (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="activity-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0C0C0B]/82 backdrop-blur-md"
          />

          {/* Modal Surface — Swipe-down-to-dismiss on mobile via top handle */}
          <motion.div
            key={activity.id}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 18 }}
            transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
            drag={reduceMotion ? false : 'y'}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.4 }}
            onDragEnd={handleMobileDragEnd}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden border border-[#F6F2EA]/16 bg-[#F6F2EA] text-[#111110] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.65)] lg:flex-row"
          >
            {/* Mobile Swipe-Down Handle */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="flex shrink-0 cursor-grab items-center justify-center bg-[#0C0C0B] py-2.5 touch-none active:cursor-grabbing sm:hidden"
              aria-hidden="true"
            >
              <span className="h-1 w-10 rounded-full bg-[#F6F2EA]/35" />
            </div>
            {/* Close button — always crisp and easy to hit */}
            <button
              type="button"
              onClick={onClose}
              aria-label={locale === 'es' ? 'Cerrar vista previa' : 'Close preview'}
              className="absolute right-3.5 top-3.5 z-20 flex h-10 w-10 items-center justify-center border border-[#F6F2EA]/25 bg-[#0C0C0B]/85 text-[#F6F2EA] transition-transform duration-150 hover:border-[#D4A86A] hover:text-[#EBD2A8] active:scale-95 cursor-pointer"
            >
              <X className="h-4 w-4" strokeWidth={1.7} />
            </button>

            {/* Left Editorial Visual Column */}
            <div className="relative flex h-56 shrink-0 flex-col justify-between overflow-hidden bg-[#0C0C0B] p-5 sm:h-64 lg:h-auto lg:w-[42%] lg:p-7">
              <img
                src={activity.image}
                alt={activity.name[locale]}
                className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0B]/92 via-[#0C0C0B]/30 to-[#0C0C0B]/55" />

              <div className="relative z-10 flex flex-wrap items-center gap-2 pr-12">
                <span className="border border-[#D4A86A]/50 bg-[#0C0C0B]/75 px-3 py-1 text-[11px] font-medium text-[#EBD2A8] backdrop-blur-sm">
                  {CATEGORY_LABELS[activity.category][locale]}
                </span>
                {allowedDayLabels && (
                  <span className="border border-[#F6F2EA]/25 bg-[#1D5E52]/90 px-2.5 py-1 text-[11px] font-medium text-[#F6F2EA]">
                    {locale === 'es' ? 'Solo ' : 'Only '}
                    {allowedDayLabels.join(' · ')}
                  </span>
                )}
              </div>

              <div className="relative z-10 space-y-2 text-[#F6F2EA]">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#F6F2EA]/85">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[#D4A86A]" strokeWidth={1.6} />
                    {activity.capacityLabel[locale]}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#D4A86A]" strokeWidth={1.6} />
                    {activity.duration[locale]}
                  </span>
                </div>
                {list && list.length > 1 && currentIndex >= 0 && (
                  <p className="text-[11px] text-[#F6F2EA]/55 tabular-nums-strict">
                    {locale === 'es' ? 'Actividad' : 'Activity'} {currentIndex + 1} / {list.length}
                  </p>
                )}
              </div>
            </div>

            {/* Right Structured Dossier Column */}
            <div className="flex min-h-0 flex-1 flex-col bg-[#F6F2EA]">
              <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-7">
                {/* Title & Rate */}
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-b border-[#111110]/12 pb-5 pr-12">
                  <h2
                    id="activity-modal-title"
                    className="font-serif-editorial text-3xl font-normal leading-[1.06] tracking-[-0.02em] text-[#111110] sm:text-[38px]"
                  >
                    {activity.name[locale]}
                  </h2>
                  <div className="text-left sm:text-right">
                    <p className="text-base font-semibold text-[#1D5E52] tabular-nums-strict">
                      {formatMoney(activity.priceCop, currency, settings.copPerUsd, locale)}
                    </p>
                    {activity.priceCop !== null && activity.priceCop > 0 && (
                      <p className="text-[11px] text-[#55534D]">{activity.priceUnit[locale]}</p>
                    )}
                  </div>
                </div>

                {/* Full Description */}
                <p className="mt-5 max-w-[65ch] text-[15px] leading-[1.68] text-[#2B2926]">
                  {activity.description[locale]}
                </p>

                {/* Operational Technical Spec Grid */}
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="border border-[#111110]/12 bg-white p-4">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1D5E52]">
                      <Users className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>{locale === 'es' ? 'Capacidad por turno' : 'Slot capacity'}</span>
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-[#111110]">
                      {activity.capacityLabel[locale]}
                    </p>
                    {activity.maxDailySlots && (
                      <p className="mt-1 text-xs text-[#55534D] tabular-nums-strict">
                        {locale === 'es'
                          ? `Límite operativo: máximo ${activity.maxDailySlots} turnos por día`
                          : `Operational cap: max ${activity.maxDailySlots} sessions per day`}
                      </p>
                    )}
                  </div>

                  <div className="border border-[#111110]/12 bg-white p-4">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1D5E52]">
                      <Clock className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>{locale === 'es' ? 'Duración de la sesión' : 'Session duration'}</span>
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-[#111110]">
                      {activity.duration[locale]}
                    </p>
                  </div>

                  <div className="border border-[#111110]/12 bg-white p-4 sm:col-span-2">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1D5E52]">
                      <Calendar className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>{locale === 'es' ? 'Horarios y disponibilidad' : 'Schedule & availability'}</span>
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-[#111110]">
                      {activity.schedule[locale]}
                    </p>
                    {activity.timeSlots.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {activity.timeSlots.map((slot) => (
                          <span
                            key={slot}
                            className="border border-[#111110]/14 bg-[#F6F2EA] px-2.5 py-1 text-xs font-medium text-[#2B2926] tabular-nums-strict"
                          >
                            {slot}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Group Tier Note (e.g. Ice Contrast 15 -> 30 pax) */}
                {activity.groupTierNote && (
                  <div className="mt-4 flex items-start gap-2.5 border border-[#D4A86A]/45 bg-[#FAF4E8] p-4 text-xs leading-relaxed text-[#4A3815]">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#9B7332]" strokeWidth={1.7} />
                    <span>{activity.groupTierNote[locale]}</span>
                  </div>
                )}

                {/* Medical Screening / Safety Protocol */}
                {activity.requiresMedicalScreening && (
                  <div className="mt-4 flex items-start gap-2.5 border border-[#1D5E52]/30 bg-[#EFF7F5] p-4 text-xs leading-relaxed text-[#14473E]">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1D5E52]" strokeWidth={1.7} />
                    <span>
                      <strong className="font-semibold">
                        {locale === 'es'
                          ? 'Protocolo de seguridad y valoración previa: '
                          : 'Safety protocol & screening: '}
                      </strong>
                      {BRAND_QUOTES.protocolNotice[locale]}
                    </span>
                  </div>
                )}

                {/* Bridge to 5-Day Retreat if included */}
                {retreatDaysIncluded.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-[#111110]/12 bg-white px-4 py-3.5 text-xs">
                    <div className="flex items-center gap-2 text-[#2B2926]">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-[#9B7332]" strokeWidth={1.7} />
                      <span>
                        {locale === 'es'
                          ? `También incluida en Experiencia de Conexión (${retreatDaysIncluded
                              .map((d) => `Día ${d.dayNumber}`)
                              .join(', ')})`
                          : `Also included in Connection Experience (${retreatDaysIncluded
                              .map((d) => `Day ${d.dayNumber}`)
                              .join(', ')})`}
                      </span>
                    </div>
                    <Link
                      href="/retiro-conexion"
                      onClick={onClose}
                      className="font-semibold text-[#1D5E52] underline underline-offset-4 hover:text-[#0C0C0B]"
                    >
                      {locale === 'es' ? 'Ver Experiencia 5D →' : 'View 5D Experience →'}
                    </Link>
                  </div>
                )}
              </div>

              {/* Sticky Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#111110]/12 bg-white px-5 py-4 sm:px-8">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleBookNow}
                    className="btn-editorial bg-[#0C0C0B] px-5 py-2.5 text-xs font-medium text-[#F6F2EA] hover:bg-[#1D5E52] cursor-pointer"
                  >
                    {locale === 'es' ? 'Solicitar turno' : 'Request time slot'}
                  </button>

                  {isExternalWa ? (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-editorial inline-flex items-center gap-1.5 border border-[#111110]/20 bg-white px-4 py-2.5 text-xs font-medium text-[#111110] hover:border-[#1D5E52] hover:text-[#1D5E52]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.7} />
                      <span>{locale === 'es' ? 'Consultar por WhatsApp' : 'Ask on WhatsApp'}</span>
                    </a>
                  ) : (
                    <Link
                      href="/contacto"
                      onClick={onClose}
                      className="btn-editorial inline-flex items-center gap-1.5 border border-[#111110]/20 bg-white px-4 py-2.5 text-xs font-medium text-[#111110] hover:border-[#1D5E52] hover:text-[#1D5E52]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.7} />
                      <span>{locale === 'es' ? 'Consultar disponibilidad' : 'Inquire'}</span>
                    </Link>
                  )}
                </div>

                {/* Prev / Next Navigation */}
                {prevActivity && nextActivity && onSelect && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelect(prevActivity)}
                      aria-label={locale === 'es' ? 'Actividad anterior' : 'Previous activity'}
                      className="flex h-9 w-9 items-center justify-center border border-[#111110]/16 bg-[#F6F2EA] text-[#111110] transition-colors hover:border-[#0C0C0B] active:scale-95 cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelect(nextActivity)}
                      aria-label={locale === 'es' ? 'Siguiente actividad' : 'Next activity'}
                      className="flex h-9 w-9 items-center justify-center border border-[#111110]/16 bg-[#F6F2EA] text-[#111110] transition-colors hover:border-[#0C0C0B] active:scale-95 cursor-pointer"
                    >
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
