'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Calendar, Clock, Eye, Search, ShieldCheck, Users, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { BRAND_QUOTES } from '@/data/seed';
import { formatMoney } from '@/lib/format';
import { SubpageHero } from '@/components/SubpageHero';
import { ActivityDetailModal } from '@/components/ActivityDetailModal';
import { EASE_OUT, SPRING_SNAPPY } from '@/components/MotionPrimitives';
import type { Activity, ActivityCategory } from '@/types/amas';

export function ActivitiesCatalogView() {
  const { locale, currency, activities, settings, openBooking } = useStore();
  const [catFilter, setCatFilter] = useState<'all' | ActivityCategory>('all');
  const [onlyWeekend, setOnlyWeekend] = useState(false);
  const [query, setQuery] = useState('');
  const [previewActivity, setPreviewActivity] = useState<Activity | null>(null);

  const activeActivities = useMemo(() => activities.filter((a) => a.active), [activities]);

  const tabs: { id: 'all' | ActivityCategory; labelEs: string; labelEn: string }[] = [
    {
      id: 'all',
      labelEs: `Todas (${activeActivities.length})`,
      labelEn: `All (${activeActivities.length})`,
    },
    { id: 'aguas_contraste', labelEs: 'Aguas & Contraste', labelEn: 'Thermal & Contrast' },
    { id: 'terapias', labelEs: 'Terapias & Equipos', labelEn: 'Holistic & Clinical' },
    { id: 'masajes_facial', labelEs: 'Masajes & Facial', labelEn: 'Massages & Facial' },
    { id: 'movimiento_verde', labelEs: 'Movimiento & Zonas Verdes', labelEn: 'Movement & Nature' },
  ];

  const filtered = useMemo(() => {
    const q = query
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    return activeActivities.filter((a) => {
      if (catFilter !== 'all' && a.category !== catFilter) return false;
      if (onlyWeekend && !(a.allowedDays && a.allowedDays.includes(6) && a.allowedDays.includes(0))) {
        return false;
      }
      if (!q) return true;
      const haystack = `${a.name.es} ${a.name.en} ${a.shortDesc.es} ${a.description.es} ${a.schedule.es} ${a.capacityLabel.es}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return haystack.includes(q);
    });
  }, [activeActivities, catFilter, onlyWeekend, query]);

  return (
    <div className="bg-[#0C0C0B] text-[#F6F2EA]">
      <SubpageHero
        image="/images/amas/holistic-massage-ceragem.webp"
        crumbEs="Actividades Individuales"
        crumbEn="Individual Activities"
        titleEs="22 actividades reservables"
        titleEn="22 standalone activities"
        subtitleEs="Cada experiencia puede reservarse de forma independiente con cupos controlados y horarios definidos. Abre cualquier ficha para conocer capacidad, turnos y protocolos."
        subtitleEn="Every experience can be booked independently by scheduled turn. Open any dossier to inspect capacities, time slots, and safety protocols."
      />

      <section className="bg-[#F6F2EA] py-16 text-[#111110] sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
          {/* Category Filter & Instant Search Toolbar */}
          <div className="flex flex-col gap-5 border-b border-[#111110]/14 pb-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {tabs.map((tab) => {
                const active = catFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCatFilter(tab.id)}
                    className={`btn-press relative border px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0C0C0B] text-[#F6F2EA]'
                        : 'border-[#111110]/16 bg-white text-[#111110] hover:border-[#D4A86A]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="activityCatPill"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 bg-[#0C0C0B]"
                      />
                    )}
                    <span className="relative z-10">
                      {locale === 'es' ? tab.labelEs : tab.labelEn}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setOnlyWeekend((prev) => !prev)}
                className={`btn-press border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  onlyWeekend
                    ? 'border-[#1D5E52] bg-[#1D5E52] text-[#F6F2EA]'
                    : 'border-[#111110]/16 bg-[#FAF7F2] text-[#1D5E52] hover:border-[#1D5E52]'
                }`}
              >
                {locale === 'es' ? 'Solo Sáb–Dom' : 'Sat–Sun only'}
              </button>
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#55534D]"
                strokeWidth={1.6}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  locale === 'es'
                    ? 'Buscar hielo, masaje, NTC, Ceragem...'
                    : 'Search ice, massage, NTC, Ceragem...'
                }
                className="w-full border border-[#111110]/18 bg-white py-2.5 pl-10 pr-9 text-xs text-[#111110] placeholder:text-[#55534D]/75 focus:border-[#0C0C0B] focus:outline-none"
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

          {/* Results Count */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[#55534D]">
            <p className="tabular-nums-strict">
              {locale === 'es'
                ? `Mostrando ${filtered.length} de ${activeActivities.length} actividades — haz clic en cualquier actividad para ver la ficha completa.`
                : `Showing ${filtered.length} of ${activeActivities.length} activities — click any item to open its full dossier.`}
            </p>
            {(catFilter !== 'all' || onlyWeekend || query) && (
              <button
                type="button"
                onClick={() => {
                  setCatFilter('all');
                  setOnlyWeekend(false);
                  setQuery('');
                }}
                className="font-medium text-[#1D5E52] underline underline-offset-4 hover:text-[#0C0C0B] cursor-pointer"
              >
                {locale === 'es' ? 'Ver todas' : 'Reset filters'}
              </button>
            )}
          </div>

          {/* Grid */}
          {filtered.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((act, idx) => {
                const isWeekendOnly =
                  act.allowedDays && act.allowedDays.includes(6) && act.allowedDays.includes(0);

                return (
                  <motion.article
                    key={act.id}
                    initial={{ opacity: 0.01, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.08 }}
                    transition={{
                      duration: 0.42,
                      delay: Math.min(idx % 3, 2) * 0.045,
                      ease: EASE_OUT,
                    }}
                    className="card-editorial group flex flex-col justify-between border border-[#111110]/14 bg-white hover:border-[#D4A86A]"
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
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0B]/60 via-transparent to-transparent" />
                        <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 bg-[#0C0C0B]/86 px-3 py-1 text-[11px] font-medium text-[#EBD2A8]">
                          <Users className="h-3 w-3" strokeWidth={1.6} />
                          {act.capacityLabel[locale]}
                        </span>
                        {isWeekendOnly && (
                          <span className="absolute right-3.5 top-3.5 bg-[#1D5E52]/92 px-2.5 py-1 text-[10.5px] font-medium text-[#F6F2EA]">
                            {locale === 'es' ? 'Sáb–Dom' : 'Sat–Sun'}
                          </span>
                        )}
                        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 border border-[#F6F2EA]/30 bg-[#0C0C0B]/80 px-2.5 py-1 text-[11px] font-medium text-[#F6F2EA] backdrop-blur-sm transition-colors group-hover:border-[#D4A86A] group-hover:text-[#EBD2A8]">
                          <Eye className="h-3 w-3" strokeWidth={1.7} />
                          <span>{locale === 'es' ? 'Vista previa' : 'Preview'}</span>
                        </span>
                      </button>

                      <div className="p-6">
                        <button
                          type="button"
                          onClick={() => setPreviewActivity(act)}
                          className="text-left cursor-pointer"
                        >
                          <h3 className="font-serif-editorial text-2xl leading-[1.12] text-[#111110] transition-colors group-hover:text-[#1D5E52] sm:text-[28px]">
                            {act.name[locale]}
                          </h3>
                        </button>

                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#55534D]">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-[#1D5E52]" strokeWidth={1.6} />
                            {act.duration[locale]}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-[#1D5E52]" strokeWidth={1.6} />
                            {act.schedule[locale]}
                          </span>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-[#55534D]">
                          {act.shortDesc[locale]}
                        </p>

                        {act.requiresMedicalScreening && (
                          <p className="mt-3.5 inline-flex items-center gap-1.5 border border-[#1D5E52]/25 bg-[#EFF7F5] px-2.5 py-1 text-[11px] font-medium text-[#1D5E52]">
                            <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
                            <span>
                              {locale === 'es'
                                ? 'Requiere valoración / protocolo de seguridad'
                                : 'Medical screening / safety protocol'}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#111110]/10 bg-[#FAF7F2] px-6 py-4">
                      <div>
                        <p className="text-sm font-semibold text-[#1D5E52] tabular-nums-strict">
                          {formatMoney(act.priceCop, currency, settings.copPerUsd, locale)}
                        </p>
                        {act.priceCop !== null && act.priceCop > 0 && (
                          <p className="text-[11px] text-[#55534D]">{act.priceUnit[locale]}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewActivity(act)}
                          className="btn-editorial border border-[#111110]/20 bg-white px-3.5 py-2 text-xs font-medium text-[#111110] hover:border-[#0C0C0B] cursor-pointer"
                        >
                          {locale === 'es' ? 'Ver ficha' : 'Details'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openBooking({ kind: 'activity', id: act.id, adults: 1 })}
                          className="btn-editorial bg-[#0C0C0B] px-4 py-2 text-xs font-medium text-[#F6F2EA] hover:bg-[#1D5E52] cursor-pointer"
                        >
                          {locale === 'es' ? 'Solicitar turno' : 'Book slot'}
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          ) : (
            <div className="mt-10 border border-[#111110]/14 bg-white p-12 text-center">
              <p className="font-serif-editorial text-2xl text-[#111110]">
                {locale === 'es'
                  ? 'No encontramos actividades con ese filtro.'
                  : 'No activities match this filter.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setCatFilter('all');
                  setOnlyWeekend(false);
                  setQuery('');
                }}
                className="mt-4 bg-[#0C0C0B] px-5 py-2.5 text-xs font-medium text-[#F6F2EA] hover:bg-[#1D5E52] cursor-pointer"
              >
                {locale === 'es' ? 'Mostrar las 22 actividades' : 'Show all 22 activities'}
              </button>
            </div>
          )}

          <div className="mt-14 border border-[#111110]/14 bg-white p-6 text-xs leading-relaxed text-[#55534D] sm:p-8">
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
