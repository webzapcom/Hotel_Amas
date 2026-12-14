'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  MessageCircle,
  ShieldCheck,
  Info,
  Plus,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { getCopy } from '@/data/i18n';
import { OPTIONAL_RETREAT_EXTRAS } from '@/data/seed';
import { buildWhatsAppUrl, formatMoney, getTomorrowIso } from '@/lib/format';
import type { Reservation } from '@/types/amas';

export function ReservationDrawer() {
  const {
    locale,
    currency,
    plans,
    activities,
    events,
    settings,
    bookingIntent,
    closeBooking,
    refreshStore,
  } = useStore();
  const t = getCopy(locale);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [visitDate, setVisitDate] = useState(getTomorrowIso());
  const [cycleOrSlot, setCycleOrSlot] = useState('');
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [selectedExtraIds, setSelectedExtraIds] = useState<string[]>([]);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [websiteTrap, setWebsiteTrap] = useState('');
  const [acceptedPolicies, setAcceptedPolicies] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdReservation, setCreatedReservation] = useState<Reservation | null>(null);

  const selectedPlan = useMemo(
    () => (bookingIntent?.kind === 'plan' ? plans.find((p) => p.id === bookingIntent.id) : null),
    [bookingIntent, plans]
  );

  const selectedActivity = useMemo(
    () =>
      bookingIntent?.kind === 'activity'
        ? activities.find((a) => a.id === bookingIntent.id)
        : null,
    [bookingIntent, activities]
  );

  const selectedEvent = useMemo(
    () => (bookingIntent?.kind === 'event' ? events.find((e) => e.id === bookingIntent.id) : null),
    [bookingIntent, events]
  );

  const slotOptions = useMemo(() => {
    if (selectedPlan?.cycles && selectedPlan.cycles.length > 0) {
      return selectedPlan.cycles.map((c) => c[locale]);
    }
    if (selectedActivity) {
      return selectedActivity.timeSlots;
    }
    if (selectedEvent) {
      return [selectedEvent.timeRange[locale]];
    }
    return locale === 'es'
      ? ['Jornada Mañana (9:00 a. m.)', 'Jornada Tarde (2:00 p. m.)', 'Por coordinar con recepción']
      : ['Morning Session (9:00 a.m.)', 'Afternoon Session (2:00 p.m.)', 'To be scheduled'];
  }, [selectedPlan, selectedActivity, selectedEvent, locale]);

  useEffect(() => {
    if (!bookingIntent) return;
    setStep(1);
    setVisitDate(bookingIntent.visitDate || getTomorrowIso());
    const defaultPax = selectedPlan ? selectedPlan.defaultGuests : 1;
    setAdults(bookingIntent.adults ?? defaultPax);
    setChildren(bookingIntent.children ?? 0);
    setSelectedExtraIds([]);
    setErrorMsg('');
    setCreatedReservation(null);
    setAcceptedPolicies(false);
    setCycleOrSlot(slotOptions[0] || '');
  }, [bookingIntent, selectedPlan, slotOptions]);

  useEffect(() => {
    if (!bookingIntent) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeBooking();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bookingIntent, closeBooking]);

  const maxGuestsAllowed = selectedActivity
    ? selectedActivity.maxGuestsPerSlot
    : selectedEvent
    ? Math.max(1, selectedEvent.capacity - selectedEvent.spotsBooked)
    : 30;

  const dateValidationError = useMemo(() => {
    if (!visitDate) return '';
    if ((settings.blockedDates || []).includes(visitDate)) {
      return locale === 'es'
        ? `La fecha ${visitDate} se encuentra sin cupos. Elige otra fecha disponible.`
        : `Date ${visitDate} is currently unavailable. Please select another date.`;
    }
    if (selectedActivity?.allowedDays && /^\d{4}-\d{2}-\d{2}$/.test(visitDate)) {
      const dow = new Date(`${visitDate}T12:00:00`).getDay();
      if (!selectedActivity.allowedDays.includes(dow)) {
        return locale === 'es'
          ? `${selectedActivity.name.es} opera exclusivamente en horario: ${selectedActivity.schedule.es}. Selecciona un sábado o domingo.`
          : `${selectedActivity.name.en} operates exclusively during: ${selectedActivity.schedule.en}. Please pick a Saturday or Sunday.`;
      }
    }
    if (adults + children > maxGuestsAllowed) {
      return locale === 'es'
        ? `Esta experiencia tiene cupo máximo de ${maxGuestsAllowed} participante(s) por turno.`
        : `Maximum capacity for this turn is ${maxGuestsAllowed} guest(s).`;
    }
    return '';
  }, [visitDate, settings.blockedDates, selectedActivity, adults, children, maxGuestsAllowed, locale]);

  const pricing = useMemo(() => {
    let baseCop: number | null = null;
    const pax = adults + children;

    if (selectedPlan && selectedPlan.priceCop !== null && selectedPlan.priceCop > 0) {
      baseCop =
        selectedPlan.pricingMode === 'per_person' ? selectedPlan.priceCop * pax : selectedPlan.priceCop;
    } else if (selectedActivity && selectedActivity.priceCop !== null && selectedActivity.priceCop > 0) {
      baseCop = selectedActivity.priceCop * pax;
    } else if (selectedEvent && selectedEvent.priceCop !== null && selectedEvent.priceCop > 0) {
      const perPerson =
        selectedEvent.priceUnit.es.toLowerCase().includes('persona') &&
        !selectedEvent.priceUnit.es.includes('2');
      baseCop = perPerson ? selectedEvent.priceCop * pax : selectedEvent.priceCop;
    }

    const extrasCop = OPTIONAL_RETREAT_EXTRAS.filter((ex) => selectedExtraIds.includes(ex.id)).reduce(
      (sum, ex) => sum + (ex.priceCop || 0),
      0
    );

    const totalCop = baseCop !== null ? baseCop + extrasCop : extrasCop > 0 ? extrasCop : null;
    return { baseCop, extrasCop, totalCop };
  }, [selectedPlan, selectedActivity, selectedEvent, adults, children, selectedExtraIds]);

  const toggleExtra = (id: string) => {
    setSelectedExtraIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingIntent) return;

    if (!customerName.trim() || !customerPhone.trim() || !customerEmail.trim()) {
      setErrorMsg(
        locale === 'es'
          ? 'Por favor completa nombre, WhatsApp y correo electrónico.'
          : 'Please complete your name, WhatsApp number, and email.'
      );
      return;
    }
    if (!acceptedPolicies) {
      setErrorMsg(
        locale === 'es'
          ? 'Debes aceptar las condiciones de programación y seguridad.'
          : 'Please accept scheduling and safety protocols.'
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemType: bookingIntent.kind,
          itemId: bookingIntent.id,
          visitDate,
          cycleOrSlot,
          adults,
          children,
          extraIds: selectedExtraIds,
          customerName,
          customerPhone,
          customerEmail,
          notes,
          website: websiteTrap,
          acceptedPolicies,
          currencySelected: currency,
          localeSelected: locale,
        }),
      });

      const data = (await res.json()) as { reservation?: Reservation; error?: string };
      if (!res.ok || !data.reservation) {
        setErrorMsg(data.error || 'No se pudo completar la solicitud.');
        return;
      }

      setCreatedReservation(data.reservation);
      setStep(3);
      await refreshStore();
    } catch {
      setErrorMsg(
        locale === 'es'
          ? 'Error de conexión al registrar tu solicitud. Intenta nuevamente.'
          : 'Network error while submitting request. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const itemTitle = selectedPlan
    ? selectedPlan.name[locale]
    : selectedActivity
    ? selectedActivity.name[locale]
    : selectedEvent
    ? selectedEvent.title[locale]
    : '';

  const itemImage =
    selectedPlan?.image ||
    selectedActivity?.image ||
    selectedEvent?.image ||
    '/images/amas/hero-sanctuary-lake.webp';

  const hasWhatsapp = Boolean((settings.contactWhatsapp || '').replace(/[^0-9]/g, ''));

  const whatsappSummaryUrl = useMemo(() => {
    if (!createdReservation) return '#';
    const extrasText =
      createdReservation.extras.length > 0
        ? createdReservation.extras.map((e) => e.name).join(', ')
        : locale === 'es'
        ? 'Ninguna'
        : 'None';

    const priceLabel =
      createdReservation.totalCop !== null
        ? formatMoney(createdReservation.totalCop, currency, settings.copPerUsd, locale)
        : locale === 'es'
        ? 'Tarifa por confirmar'
        : 'Rate upon request';

    const msg =
      locale === 'es'
        ? `Hola Hotel Amas 👋 Acabo de registrar mi solicitud de reserva:\n• Código: ${createdReservation.code}\n• Experiencia: ${createdReservation.itemName}\n• Fecha: ${createdReservation.visitDate}\n• Ciclo / Turno: ${createdReservation.cycleOrSlot}\n• Participantes: ${createdReservation.adults} adultos${createdReservation.children > 0 ? `, ${createdReservation.children} niños` : ''}\n• Opcionales: ${extrasText}\n• Tarifa: ${priceLabel}\n• Nombre: ${createdReservation.customerName}\n• Correo: ${createdReservation.customerEmail}`
        : `Hello Hotel Amas 👋 I just registered a booking request:\n• Code: ${createdReservation.code}\n• Experience: ${createdReservation.itemName}\n• Date: ${createdReservation.visitDate}\n• Cycle / Slot: ${createdReservation.cycleOrSlot}\n• Guests: ${createdReservation.adults} adults${createdReservation.children > 0 ? `, ${createdReservation.children} children` : ''}\n• Add-ons: ${extrasText}\n• Rate: ${priceLabel}\n• Name: ${createdReservation.customerName}`;

    return buildWhatsAppUrl(settings.contactWhatsapp, msg);
  }, [createdReservation, settings, locale, currency]);

  const showContrastGroupNotice =
    (selectedActivity?.id === 'act-contraste-grupal' ||
      selectedPlan?.id === 'retiro-grupal-contraste') &&
    adults + children > 15;

  return (
    <AnimatePresence>
      {bookingIntent && (
        <motion.div
          className="fixed inset-0 z-[70] flex justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          <div
            className="absolute inset-0 bg-[#0C0C0B]/80 backdrop-blur-sm"
            onClick={closeBooking}
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.36, ease: [0.32, 0.72, 0, 1] }}
            className="overscroll-contain-strict relative z-10 flex h-full w-full max-w-xl flex-col bg-[#F6F2EA] text-[#111110] shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label={t.booking.title}
          >
            {/* Header */}
            <div className="relative h-36 shrink-0 overflow-hidden bg-[#0C0C0B]">
              <img
                src={itemImage}
                alt={itemTitle}
                className="h-full w-full object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0B] via-[#0C0C0B]/45 to-transparent" />
              <button
                type="button"
                onClick={closeBooking}
                className="absolute right-4 top-4 rounded-full border border-white/20 bg-[#0C0C0B]/70 p-2 text-white hover:bg-[#0C0C0B] cursor-pointer"
                aria-label="Cerrar reserva"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute bottom-4 left-6 right-6 text-white">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#EBD2A8]">
                  {bookingIntent.kind === 'activity'
                    ? selectedActivity?.capacityLabel[locale]
                    : bookingIntent.kind === 'event'
                    ? locale === 'es'
                      ? 'Reserva de Evento'
                      : 'Event Reservation'
                    : t.booking.title}
                </span>
                <h2 className="mt-0.5 font-serif-editorial text-2xl sm:text-3xl leading-tight truncate">
                  {itemTitle}
                </h2>
              </div>
            </div>

            {/* Stepper */}
            <div className="grid grid-cols-3 border-b border-[#111110]/12 bg-[#ECE6DB] text-center text-[11.5px] font-medium">
              {t.booking.steps.map((label, idx) => {
                const sNum = (idx + 1) as 1 | 2 | 3;
                const active = step === sNum;
                const done = step > sNum;
                return (
                  <div
                    key={label}
                    className={`py-3 transition-colors border-b-2 ${
                      active
                        ? 'border-[#1D5E52] bg-[#F6F2EA] text-[#111110]'
                        : done
                        ? 'border-transparent text-[#1D5E52]'
                        : 'border-transparent text-[#55534D]/65'
                    }`}
                  >
                    {label}
                  </div>
                );
              })}
            </div>

            <div className="overscroll-contain-strict flex-1 overflow-y-auto p-6">
              {step === 1 && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#55534D]">
                        <Calendar className="h-3.5 w-3.5 text-[#1D5E52]" />
                        {t.booking.visitDate}
                      </span>
                      <input
                        type="date"
                        min={getTomorrowIso()}
                        value={visitDate}
                        onChange={(e) => setVisitDate(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#111110]/18 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-[#1D5E52] focus:outline-none"
                      />
                    </label>

                    <label className="block">
                      <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#55534D]">
                        <Clock className="h-3.5 w-3.5 text-[#1D5E52]" />
                        {t.booking.cycleOrSlot}
                      </span>
                      <select
                        value={cycleOrSlot}
                        onChange={(e) => setCycleOrSlot(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#111110]/18 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-[#1D5E52] focus:outline-none"
                      >
                        {slotOptions.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  {dateValidationError && (
                    <p className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                      <span>{dateValidationError}</span>
                    </p>
                  )}

                  {showContrastGroupNotice && (
                    <p className="flex items-start gap-2 rounded-xl border border-[#1D5E52]/30 bg-[#E6F2EF] px-3.5 py-2.5 text-xs font-medium text-[#113D35]">
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1D5E52]" />
                      <span>
                        {locale === 'es'
                          ? 'Grupo mayor a 15 personas: se asignará instructor adicional y más tinas de hielo (aplica costo adicional).'
                          : 'Group above 15 guests: an additional instructor and extra ice tubs are included (extra fee applies).'}
                      </span>
                    </p>
                  )}

                  {selectedActivity?.requiresMedicalScreening && (
                    <p className="rounded-xl border border-[#D4A86A]/45 bg-[#FFF9ED] px-3.5 py-2.5 text-xs leading-relaxed text-[#5C451D]">
                      {locale === 'es'
                        ? 'Esta terapia está sujeta a protocolo de seguridad, valoración médica cuando corresponda y adaptación a tus condiciones de salud.'
                        : 'This therapy is subject to safety protocols, medical screening when indicated, and adaptation to your physical condition.'}
                    </p>
                  )}

                  {/* Guests steppers */}
                  <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#111110]/10 bg-white/75 p-4">
                    <div>
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-[#111110]">
                        <Users className="h-3.5 w-3.5 text-[#1D5E52]" />
                        {t.booking.adults}
                      </span>
                      <div className="mt-2 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setAdults((v) => Math.max(1, v - 1))}
                          className="h-8 w-8 rounded-full border border-[#111110]/20 bg-white text-sm font-semibold hover:border-[#1D5E52] cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-base font-bold tabular-nums-strict">
                          {adults}
                        </span>
                        <button
                          type="button"
                          onClick={() => setAdults((v) => Math.min(maxGuestsAllowed, v + 1))}
                          className="h-8 w-8 rounded-full border border-[#111110]/20 bg-white text-sm font-semibold hover:border-[#1D5E52] cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="text-xs font-semibold text-[#111110]">
                        {t.booking.children}
                      </span>
                      <div className="mt-2 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setChildren((v) => Math.max(0, v - 1))}
                          className="h-8 w-8 rounded-full border border-[#111110]/20 bg-white text-sm font-semibold hover:border-[#1D5E52] cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-base font-bold tabular-nums-strict">
                          {children}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setChildren((v) => Math.min(Math.max(0, maxGuestsAllowed - adults), v + 1))
                          }
                          className="h-8 w-8 rounded-full border border-[#111110]/20 bg-white text-sm font-semibold hover:border-[#1D5E52] cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Optional Complementary Therapies */}
                  <div>
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#1D5E52]">
                      <Plus className="h-3.5 w-3.5" />
                      {t.booking.extrasTitle}
                    </h3>
                    <div className="mt-3 space-y-2">
                      {OPTIONAL_RETREAT_EXTRAS.map((extra) => {
                        const checked = selectedExtraIds.includes(extra.id);
                        return (
                          <label
                            key={extra.id}
                            className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-sm transition-colors cursor-pointer ${
                              checked
                                ? 'border-[#1D5E52] bg-[#1D5E52]/8'
                                : 'border-[#111110]/12 bg-white hover:border-[#111110]/28'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleExtra(extra.id)}
                                className="h-4 w-4 accent-[#1D5E52]"
                              />
                              <span className="text-xs font-medium text-[#111110] sm:text-sm">
                                {extra.name[locale]}
                              </span>
                            </div>
                            <span className="shrink-0 text-xs font-semibold text-[#1D5E52] tabular-nums-strict">
                              {extra.priceCop !== null && extra.priceCop > 0
                                ? `+${formatMoney(extra.priceCop, currency, settings.copPerUsd, locale)}`
                                : locale === 'es'
                                ? 'Por definir'
                                : 'Upon request'}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <form id="amasGuestForm" onSubmit={handleSubmit} className="space-y-4">
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={websiteTrap}
                    onChange={(e) => setWebsiteTrap(e.target.value)}
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
                  />
                  <label className="block">
                    <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#55534D]">
                      {t.booking.name} *
                    </span>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={locale === 'es' ? 'Ej. Laura Gómez' : 'e.g. Laura Gomez'}
                      className="mt-1.5 w-full rounded-xl border border-[#111110]/20 bg-white px-4 py-3 text-sm focus:border-[#1D5E52] focus:outline-none"
                    />
                  </label>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#55534D]">
                        {t.booking.phone} *
                      </span>
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+57 300 000 0000"
                        className="mt-1.5 w-full rounded-xl border border-[#111110]/20 bg-white px-4 py-3 text-sm focus:border-[#1D5E52] focus:outline-none"
                      />
                    </label>

                    <label className="block">
                      <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#55534D]">
                        {t.booking.email} *
                      </span>
                      <input
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="tu@correo.com"
                        className="mt-1.5 w-full rounded-xl border border-[#111110]/20 bg-white px-4 py-3 text-sm focus:border-[#1D5E52] focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#55534D]">
                      {locale === 'es' ? 'Notas opcionales' : 'Optional notes'}
                    </span>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={t.booking.notes}
                      className="mt-1.5 w-full rounded-xl border border-[#111110]/20 bg-white px-4 py-3 text-sm focus:border-[#1D5E52] focus:outline-none"
                    />
                  </label>

                  <label className="flex items-start gap-3 rounded-2xl border border-[#1D5E52]/25 bg-white p-4 text-xs leading-relaxed text-[#354038] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acceptedPolicies}
                      onChange={(e) => setAcceptedPolicies(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#1D5E52]"
                    />
                    <span>{t.booking.policyAccept}</span>
                  </label>

                  {errorMsg && (
                    <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                      {errorMsg}
                    </p>
                  )}
                </form>
              )}

              {step === 3 && createdReservation && (
                <div className="space-y-5 py-2 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#1D5E52]/12 text-[#1D5E52]">
                    <CheckCircle2 className="h-8 w-8" strokeWidth={1.7} />
                  </div>
                  <div>
                    <h3 className="font-serif-editorial text-3xl text-[#111110]">
                      {t.booking.successTitle}
                    </h3>
                    <p className="mt-2 text-sm text-[#55534D]">{t.booking.successSub}</p>
                  </div>

                  <div className="rounded-2xl border border-[#111110]/10 bg-white p-5 text-left text-sm">
                    <div className="flex items-center justify-between border-b border-[#111110]/10 pb-3">
                      <span className="text-xs uppercase tracking-[0.12em] text-[#55534D]">
                        {t.booking.successCode}
                      </span>
                      <span className="font-mono text-base font-bold text-[#1D5E52]">
                        {createdReservation.code}
                      </span>
                    </div>
                    <dl className="mt-3 space-y-2 text-xs sm:text-sm">
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#55534D]">{locale === 'es' ? 'Experiencia' : 'Experience'}</dt>
                        <dd className="text-right font-semibold">{createdReservation.itemName}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#55534D]">{locale === 'es' ? 'Fecha y ciclo/turno' : 'Date & shift'}</dt>
                        <dd className="text-right font-medium">
                          {createdReservation.visitDate} · {createdReservation.cycleOrSlot}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#55534D]">{locale === 'es' ? 'Participantes' : 'Guests'}</dt>
                        <dd className="font-medium">
                          {createdReservation.adults} {locale === 'es' ? 'adultos' : 'adults'}
                          {createdReservation.children > 0
                            ? ` · ${createdReservation.children} ${locale === 'es' ? 'niños' : 'kids'}`
                            : ''}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 border-t border-[#111110]/10 pt-2">
                        <dt className="font-semibold">{t.booking.subtotal}</dt>
                        <dd className="font-bold text-[#1D5E52] tabular-nums-strict">
                          {formatMoney(createdReservation.totalCop, currency, settings.copPerUsd, locale)}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="space-y-2.5">
                    {hasWhatsapp && (
                      <a
                        href={whatsappSummaryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-press flex w-full items-center justify-center gap-2 rounded-full bg-[#1D5E52] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#154A40]"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>{t.booking.sendWa}</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={closeBooking}
                      className="btn-press w-full rounded-full border border-[#111110]/15 py-3 text-xs font-semibold text-[#55534D] hover:text-[#111110] cursor-pointer"
                    >
                      {t.booking.close}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {step < 3 && (
              <div className="shrink-0 border-t border-[#111110]/10 bg-white px-6 py-4">
                <div className="mb-3 flex items-baseline justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#55534D]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#1D5E52]" />
                    {t.booking.subtotal}
                  </span>
                  <div className="text-right">
                    <p className="text-xl font-bold text-[#111110] tabular-nums-strict">
                      {formatMoney(pricing.totalCop, currency, settings.copPerUsd, locale)}
                    </p>
                    {pricing.totalCop !== null && pricing.totalCop > 0 && (
                      <p className="text-[11px] text-[#55534D] tabular-nums-strict">
                        {currency === 'COP'
                          ? `≈ ${formatMoney(pricing.totalCop, 'USD', settings.copPerUsd, locale)}`
                          : `(${formatMoney(pricing.totalCop, 'COP', settings.copPerUsd, locale)})`}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  {step === 2 && (
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="btn-press border border-[#111110]/25 px-5 py-3.5 text-xs font-medium text-[#111110] cursor-pointer"
                    >
                      {t.booking.back}
                    </button>
                  )}

                  {step === 1 ? (
                    <button
                      type="button"
                      disabled={Boolean(dateValidationError)}
                      onClick={() => setStep(2)}
                      className="lux-btn flex-1 border border-[#0C0C0B] bg-[#0C0C0B] py-3.5 text-sm font-medium text-[#F6F2EA] hover:border-[#D4A86A] disabled:opacity-45 disabled:pointer-events-none"
                    >
                      <span className="lux-btn-fill bg-[#D4A86A]" aria-hidden="true" />
                      <span className="lux-btn-label-wrap">
                        <span className="lux-btn-label-top">{t.booking.next}</span>
                        <span className="lux-btn-label-bottom text-[#0C0C0B]" aria-hidden="true">
                          {t.booking.next}
                        </span>
                      </span>
                    </button>
                  ) : (
                    <button
                      type="submit"
                      form="amasGuestForm"
                      disabled={submitting}
                      className="lux-btn flex-1 border border-[#1D5E52] bg-[#1D5E52] py-3.5 text-sm font-medium text-[#F6F2EA] hover:border-[#D4A86A] disabled:opacity-60"
                    >
                      <span className="lux-btn-fill bg-[#D4A86A]" aria-hidden="true" />
                      <span className="lux-btn-label-wrap">
                        <span className="lux-btn-label-top">
                          {submitting ? t.booking.submitting : t.booking.confirmBtn}
                        </span>
                        <span className="lux-btn-label-bottom text-[#0C0C0B]" aria-hidden="true">
                          {submitting ? t.booking.submitting : t.booking.confirmBtn}
                        </span>
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
