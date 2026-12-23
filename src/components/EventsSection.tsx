'use client';

import React from 'react';
import { Calendar, Check, Clock, Repeat, Users } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatEventDisplayDate, formatMoney } from '@/lib/format';
import { MotionStagger, MotionStaggerItem } from '@/components/MotionPrimitives';
import {
  PendingInlineText,
  PendingPhotoTag,
  PendingSectionNotice,
} from '@/components/ClientPendingMarker';

export function EventsSection() {
  const { locale, currency, events, settings, openBooking } = useStore();
  const visibleEvents = events.filter((e) => e.status !== 'draft');

  return (
    <section className="bg-[#F6F2EA] py-20 text-[#111110] sm:py-28">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="border-b border-[#111110]/14 pb-8">
          <h2 className="font-serif-editorial text-[38px] font-normal leading-tight sm:text-[52px]">
            {locale === 'es' ? 'Agenda de encuentros y talleres' : 'Gatherings & special sessions'}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#55534D]">
            {locale === 'es'
              ? 'Sesiones grupales recurrentes de contraste en hielo, baños de sonido, círculo de fuego y fechas especiales publicadas en vivo.'
              : 'Recurring group cold-heat contrast sessions, harmonic sound baths, fire circles, and special dates.'}
          </p>
        </div>

        <PendingSectionNotice
          className="mt-8"
          title="EVENTOS DE MUESTRA — FALTA CONFIRMAR AGENDA REAL DE HOTEL AMAS"
          items={[
            'Confirmar fechas, horarios, cupos y tarifas en COP de los próximos eventos o sesiones grupales que deseen publicar.',
            'Enviar fotos reales de cada evento o actividad grupal (se pueden cargar directamente desde el panel).',
          ]}
        />

        <MotionStagger stagger={0.07} className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
          {visibleEvents.map((ev) => {
            const remaining = Math.max(0, ev.capacity - ev.spotsBooked);
            const soldOut = ev.status === 'sold_out' || remaining === 0;

            return (
              <MotionStaggerItem key={ev.id}>
                <article className="card-editorial group flex h-full flex-col justify-between border border-[#111110]/14 bg-white hover:border-[#D4A86A]">
                  <div>
                    <div className="relative aspect-[16/9] overflow-hidden bg-[#0C0C0B]">
                      <img
                        src={ev.image}
                        alt={ev.title[locale]}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                    <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 bg-[#0C0C0B]/88 px-3 py-1 text-[11px] font-medium text-[#EBD2A8]">
                      {ev.type === 'recurring' ? (
                        <Repeat className="h-3 w-3" />
                      ) : (
                        <Calendar className="h-3 w-3" />
                      )}
                      {ev.type === 'recurring'
                        ? ev.recurrenceLabel[locale]
                        : formatEventDisplayDate(ev, locale)}
                    </span>
                    <PendingPhotoTag
                      label="FOTO PROVISIONAL · Enviar foto real de este evento"
                      position="bottom-left"
                    />
                  </div>

                  <div className="p-6 sm:p-8">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <h3 className="font-serif-editorial text-3xl text-[#111110]">
                        {ev.title[locale]}
                      </h3>
                      {ev.priceCop !== null && ev.priceCop > 0 ? (
                        <span className="text-sm font-bold text-[#1D5E52] tabular-nums-strict">
                          {formatMoney(ev.priceCop, currency, settings.copPerUsd, locale)}
                        </span>
                      ) : (
                        <PendingInlineText text="FALTA TARIFA" />
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#55534D]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#1D5E52]" />
                        {ev.timeRange[locale]}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums-strict">
                        <Users className="h-3.5 w-3.5 text-[#1D5E52]" />
                        {locale === 'es'
                          ? `${remaining} de ${ev.capacity} cupos disponibles`
                          : `${remaining} of ${ev.capacity} spots left`}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#55534D]">
                      {ev.description[locale]}
                    </p>

                    {ev.inclusions[locale].length > 0 && (
                      <ul className="mt-5 space-y-2 border-t border-[#111110]/10 pt-4 text-xs text-[#111110]/85">
                        {ev.inclusions[locale].map((inc, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1D5E52]" />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="border-t border-[#111110]/10 bg-[#FAF7F2] px-6 py-4 sm:px-8">
                  <button
                    type="button"
                    disabled={soldOut}
                    onClick={() => openBooking({ kind: 'event', id: ev.id, adults: 1 })}
                    className="btn-editorial w-full bg-[#0C0C0B] py-3 text-xs font-medium uppercase tracking-[0.1em] text-[#F6F2EA] hover:bg-[#1D5E52] disabled:opacity-45 cursor-pointer"
                  >
                    {soldOut
                      ? locale === 'es'
                        ? 'Cupos agotados'
                        : 'Sold out'
                      : locale === 'es'
                      ? 'Apartar cupo'
                      : 'Reserve spot'}
                  </button>
                </div>
                </article>
              </MotionStaggerItem>
            );
          })}
        </MotionStagger>
      </div>
    </section>
  );
}
