'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Calendar, Check, Clock, MessageCircle, PlusCircle } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { buildWhatsAppUrl, formatMoney } from '@/lib/format';
import { MotionReveal } from '@/components/MotionPrimitives';
import { RevealImage } from '@/components/RevealImage';
import {
  PendingInlineText,
  PendingPhotoTag,
  PendingSectionNotice,
} from '@/components/ClientPendingMarker';
import type { PlanCategory } from '@/types/amas';

export function PlansCatalogSection() {
  const { locale, currency, plans, activities, settings, openBooking } = useStore();
  const [filter, setFilter] = useState<'all' | PlanCategory>('all');

  const activePlans = useMemo(() => plans.filter((p) => p.active), [plans]);
  const flagshipPlan = activePlans.find((p) => p.id === 'retiro-conexion-renueva') || activePlans[0];
  const additionalPlans = activePlans.filter((p) => p.id !== flagshipPlan?.id);

  const categories: { id: 'all' | PlanCategory; labelEs: string; labelEn: string }[] = [
    { id: 'all', labelEs: `Todos (${activePlans.length})`, labelEn: `All (${activePlans.length})` },
    { id: 'retiro', labelEs: 'Experiencia 5D / 4N', labelEn: '5D / 4N Experience' },
    { id: 'pasadia', labelEs: 'Pasadías', labelEn: 'Day Passes' },
    { id: 'escapada', labelEs: 'Escapadas', labelEn: 'Short Stays' },
    { id: 'combos', labelEs: 'Combos', labelEn: 'Combos' },
    { id: 'grupos', labelEs: 'Grupos', labelEn: 'Groups' },
  ];

  const visibleAdditional = useMemo(() => {
    if (filter === 'all') return additionalPlans;
    return additionalPlans.filter((p) => p.category === filter);
  }, [additionalPlans, filter]);

  const showFlagship =
    flagshipPlan && (filter === 'all' || flagshipPlan.category === filter);

  const waHref = buildWhatsAppUrl(
    settings.contactWhatsapp,
    locale === 'es'
      ? 'Hola Hotel Amas, quiero recibir información sobre la Experiencia de Conexión (5 días) o próximos planes cortos.'
      : 'Hello Hotel Amas, I would like information about the 5-Day Connection Experience or upcoming short plans.'
  );
  const isExternalWa = waHref.startsWith('http');

  return (
    <section className="bg-[#F6F2EA] py-20 text-[#111110] sm:py-28">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        {/* Header */}
        <div className="flex flex-col gap-6 border-b border-[#111110]/12 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-serif-editorial text-[36px] font-normal leading-[1.04] tracking-[-0.02em] sm:text-[52px]">
              {locale === 'es' ? 'Programas de Hotel Amas' : 'Hotel Amas Programs'}
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#55534D]">
              {locale === 'es'
                ? 'Actualmente presentamos nuestra Experiencia de Conexión de 5 días y 4 noches. Nuevos planes de menor duración se habilitarán en este espacio próximamente.'
                : 'We currently present our signature 5-day / 4-night Connection Experience. Additional shorter programs will be published in this space soon.'}
            </p>
          </div>

          {/* Only render category filter pills once more than 1 plan exists */}
          {additionalPlans.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const active = filter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFilter(cat.id)}
                    className={`border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0C0C0B] bg-[#0C0C0B] text-[#F6F2EA]'
                        : 'border-[#111110]/16 bg-white text-[#111110] hover:border-[#D4A86A]'
                    }`}
                  >
                    {locale === 'es' ? cat.labelEs : cat.labelEn}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Flagship Official Plan — Full Editorial Showcase */}
        {showFlagship && flagshipPlan && (
          <MotionReveal>
            <article className="mt-12 grid grid-cols-1 overflow-hidden border border-[#111110]/14 bg-white lg:grid-cols-12">
              <div className="relative min-h-[300px] overflow-hidden bg-[#0C0C0B] lg:col-span-5">
                <RevealImage
                  src={flagshipPlan.image}
                  alt={flagshipPlan.name[locale]}
                  className="h-full min-h-[300px] w-full"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0C0B]/70 via-transparent to-[#0C0C0B]/30" />
                <span className="absolute left-5 top-5 border border-[#D4A86A]/55 bg-[#0C0C0B]/82 px-3.5 py-1.5 text-[11px] font-medium text-[#EBD2A8] backdrop-blur-sm">
                  {flagshipPlan.badge[locale]}
                </span>
                <PendingPhotoTag
                  label="FOTO PROVISIONAL · Enviar foto real de Experiencia de Conexión"
                  position="bottom-left"
                />
              </div>

            <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#111110]/10 pb-5">
                  <div>
                    <h3 className="font-serif-editorial text-3xl text-[#111110] sm:text-[42px]">
                      {flagshipPlan.name[locale]}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#55534D]">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#1D5E52]">
                        <Clock className="h-3.5 w-3.5" strokeWidth={1.7} />
                        {flagshipPlan.duration[locale]}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#1D5E52]" strokeWidth={1.7} />
                        {flagshipPlan.schedule[locale]}
                      </span>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    {flagshipPlan.priceCop !== null && flagshipPlan.priceCop > 0 ? (
                      <>
                        <p className="text-lg font-semibold text-[#1D5E52] tabular-nums-strict">
                          {formatMoney(flagshipPlan.priceCop, currency, settings.copPerUsd, locale)}
                        </p>
                        <p className="text-[11px] text-[#55534D]">{flagshipPlan.priceUnit[locale]}</p>
                      </>
                    ) : (
                      <PendingInlineText text="FALTA TARIFA OFICIAL (COP)" />
                    )}
                  </div>
                </div>

                <p className="mt-5 max-w-[65ch] text-[15px] leading-[1.68] text-[#2B2926]">
                  {flagshipPlan.description[locale]}
                </p>

                <ul className="mt-6 grid grid-cols-1 gap-2.5 text-xs leading-relaxed text-[#2B2926] sm:grid-cols-2">
                  {flagshipPlan.inclusions[locale].map((inc, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1D5E52]" strokeWidth={1.8} />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#111110]/10 pt-6">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      openBooking({
                        kind: 'plan',
                        id: flagshipPlan.id,
                        adults: flagshipPlan.defaultGuests,
                      })
                    }
                    className="btn-editorial bg-[#0C0C0B] px-6 py-3 text-xs font-medium text-[#F6F2EA] hover:bg-[#1D5E52] cursor-pointer"
                  >
                    {locale === 'es' ? 'Solicitar cupo' : 'Request spot'}
                  </button>
                  <Link
                    href="/retiro-conexion"
                    className="btn-editorial group inline-flex items-center gap-1.5 border border-[#111110]/20 bg-white px-5 py-3 text-xs font-medium text-[#111110] hover:border-[#0C0C0B]"
                  >
                    <span>
                      {locale === 'es' ? 'Ver itinerario completo de 5 días' : 'Explore full 5-day schedule'}
                    </span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.7}
                    />
                  </Link>
                </div>
              </div>
            </div>
            </article>
          </MotionReveal>
        )}

        {/* Future Plans Grid — automatically renders any new plans added in /admin */}
        {visibleAdditional.length > 0 && (
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {visibleAdditional.map((plan) => (
              <article
                key={plan.id}
                className="flex flex-col justify-between border border-[#111110]/14 bg-white"
              >
                <div>
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#0C0C0B]">
                    <img
                      src={plan.image}
                      alt={plan.name[locale]}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-4 top-4 bg-[#0C0C0B]/85 px-3 py-1 text-[11px] font-medium text-[#EBD2A8]">
                      {plan.badge[locale]}
                    </span>
                  </div>

                  <div className="p-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif-editorial text-3xl text-[#111110]">
                        {plan.name[locale]}
                      </h3>
                      <span className="text-sm font-semibold text-[#1D5E52] tabular-nums-strict">
                        {formatMoney(plan.priceCop, currency, settings.copPerUsd, locale)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#55534D]">
                      {plan.duration[locale]} · {plan.schedule[locale]}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#55534D]">
                      {plan.description[locale]}
                    </p>

                    {plan.inclusions[locale].length > 0 && (
                      <ul className="mt-5 space-y-2 border-t border-[#111110]/10 pt-4 text-xs text-[#111110]/85">
                        {plan.inclusions[locale].map((inc, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1D5E52]" />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="border-t border-[#111110]/10 bg-[#FAF7F2] px-6 py-4">
                  <button
                    type="button"
                    onClick={() => openBooking({ kind: 'plan', id: plan.id, adults: plan.defaultGuests })}
                    className="bg-[#0C0C0B] px-5 py-2.5 text-xs font-medium text-[#F6F2EA] hover:bg-[#1D5E52] transition-colors cursor-pointer"
                  >
                    {locale === 'es' ? 'Solicitar reserva' : 'Request booking'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Reserved Space for Upcoming Smaller Plans (Honest, Zero Fabricated Packages) */}
        <MotionReveal delay={0.08} className="mt-14 border border-dashed border-[#111110]/22 bg-[#FAF7F2] p-8 sm:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1D5E52]">
                <PlusCircle className="h-4 w-4" strokeWidth={1.7} />
                <span>
                  {locale === 'es'
                    ? 'Espacio reservado · Próximos planes'
                    : 'Reserved space · Upcoming programs'}
                </span>
              </div>
              <h3 className="mt-2 font-serif-editorial text-3xl text-[#111110] sm:text-4xl">
                {locale === 'es'
                  ? 'Próximamente: nuevos planes de menor duración'
                  : 'Coming soon: new shorter wellness programs'}
              </h3>
              <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-[#55534D]">
                {locale === 'es'
                  ? `Estamos preparando nuevos formatos de estadía corta que se publicarán aquí mismo. Mientras tanto, puedes vivir la Experiencia de Conexión de 5 días o armar tu propia visita reservando cualquiera de nuestros ${activities.length} servicios adicionales.`
                  : `We are preparing additional shorter formats that will be published right here. Meanwhile, you can join the full 5-day Connection Experience or build your own visit across our ${activities.length} add-on services.`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
              <Link
                href="/actividades"
                className="btn-editorial bg-[#0C0C0B] px-5 py-3 text-xs font-medium text-[#F6F2EA] hover:bg-[#1D5E52]"
              >
                {locale === 'es'
                  ? `Ver ${activities.length} servicios adicionales`
                  : `Explore ${activities.length} add-on services`}
              </Link>
              {isExternalWa ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-editorial inline-flex items-center gap-1.5 border border-[#111110]/20 bg-white px-4 py-3 text-xs font-medium text-[#111110] hover:border-[#1D5E52] hover:text-[#1D5E52]"
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span>{locale === 'es' ? 'Consultar por WhatsApp' : 'Ask on WhatsApp'}</span>
                </a>
              ) : (
                <Link
                  href="/contacto"
                  className="btn-editorial inline-flex items-center gap-1.5 border border-[#111110]/20 bg-white px-4 py-3 text-xs font-medium text-[#111110] hover:border-[#1D5E52] hover:text-[#1D5E52]"
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span>{locale === 'es' ? 'Solicitar información' : 'Request details'}</span>
                </Link>
              )}
            </div>
          </div>

          <PendingSectionNotice
            className="mt-6"
            title="FALTA DEFINIR SI QUIEREN ACTIVAR PLANES CORTOS Y MEDIOS DE PAGO"
            items={[
              'Si desean publicar pasadías (1 día), escapadas de fin de semana (2D/1N) o combos (ej. Jacuzzi + Masaje), enviar: nombre del plan, duración, qué incluye, foto real y tarifa en COP.',
              'Confirmar medios de pago aceptados y porcentaje de anticipo para reservar cualquier plan.',
            ]}
          />
        </MotionReveal>
      </div>
    </section>
  );
}
