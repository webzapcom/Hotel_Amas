'use client';

import React from 'react';
import { Clock, Mail, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { BRAND_QUOTES, RETREAT_CYCLES } from '@/data/seed';
import { buildWhatsAppUrl } from '@/lib/format';
import { SubpageHero } from '@/components/SubpageHero';
import { LuxuryButton } from '@/components/LuxuryButton';

export function ContactoView() {
  const { locale, settings, openBooking } = useStore();

  const hasWhatsapp = Boolean((settings.contactWhatsapp || '').replace(/[^0-9]/g, ''));
  const waUrl = buildWhatsAppUrl(
    settings.contactWhatsapp,
    locale === 'es'
      ? 'Hola Hotel Amas, quiero consultar fechas y disponibilidad.'
      : 'Hello Hotel Amas, I would like to inquire about availability.'
  );

  const faqs =
    locale === 'es'
      ? [
          {
            q: '¿Cuáles son los días de entrada del Retiro CONEXIÓN · RENUEVA (5D/4N)?',
            a: 'Contamos con tres ciclos semanales: Lunes a Viernes, Martes a Sábado y Jueves a Lunes. El ingreso (check-in) del Día 1 es a las 2:00 p. m. y la salida (check-out) del Día 5 es a las 12:00 m.',
          },
          {
            q: '¿Qué días operan los masajes personalizados y la cámara de vapor (turco)?',
            a: 'Los masajes individuales de 50 minutos (Deportivo, Relajante, Linfático y Shiatsu) están disponibles para venta independiente sábados y domingos. El Turco (15 personas por turno) opera sábados y domingos desde las 9:00 a. m. hasta el cierre (9:00 – 10:00 p. m.).',
          },
          {
            q: '¿La Terapia NTC y Medicina Tradicional China son iguales?',
            a: 'No. Son dos terapias independientes: Terapia NTC cuenta con 1 espacio individual en sesiones de 30 minutos, y Medicina Tradicional China es una consulta/sesión terapéutica aparte.',
          },
          {
            q: '¿Cómo funciona la inmersión en hielo para grupos de más de 15 personas?',
            a: 'La sesión base grupal cubre hasta 15 personas. Para grupos de 16 hasta 30 participantes se integra un segundo instructor y tinas adicionales de hielo (aplica costo adicional). También hay turno estándar no personalizado para máximo 5 personas.',
          },
          {
            q: '¿Cómo se programan Alphabiotismo, Ceragem, Luz Infrarroja y Sueros?',
            a: 'Alphabiotismo atiende 1 persona cada 30 minutos (máximo 8 por día); Camilla Ceragem tiene 2 camillas (40–50 min); Luz Infrarroja cuenta con 2 equipos cada 40 min; Aplicación de Sueros tiene 2 puestos y requiere valoración médica previa y supervisión profesional.',
          },
        ]
      : [
          {
            q: 'What are the weekly entry cycles for the 5-Day / 4-Night Retreat?',
            a: 'We operate three weekly check-in cycles: Monday to Friday, Tuesday to Saturday, and Thursday to Monday. Day 1 check-in is at 2:00 p.m. and Day 5 check-out is at 12:00 p.m.',
          },
          {
            q: 'When are personalized massages and the steam chamber (Turco) available?',
            a: 'Personalized 50-minute massages (Sports, Relaxing, Lymphatic, and Shiatsu) are sold individually on Saturdays and Sundays. The Turco steam chamber (15 guests/turn) operates Saturdays and Sundays from 9:00 a.m. until closing (9:00–10:00 p.m.).',
          },
          {
            q: 'Are NTC Therapy and Traditional Chinese Medicine the same?',
            a: 'No. They are two separate therapies: NTC Therapy is a 30-minute individual treatment in its own space, distinct from Traditional Chinese Medicine sessions.',
          },
          {
            q: 'How does Ice Immersion work for groups larger than 15 people?',
            a: 'The standard group session supports up to 15 guests. For 16 to 30 participants, an extra instructor and additional ice tubs are added at additional cost. Standard non-personalized ice sessions hold up to 5 guests.',
          },
          {
            q: 'How are Alphabiotism, Ceragem, Infrared Light, and IV Drips scheduled?',
            a: 'Alphabiotism handles 1 guest every 30 min (max 8/day); Ceragem operates 2 beds (40–50 min); Infrared Light uses 2 units every 40 min; IV Drips have 2 stations and require prior medical screening.',
          },
        ];

  return (
    <div className="bg-[#0C0C0B] text-[#F6F2EA]">
      <SubpageHero
        image="/images/amas/forest-walk-firepit.webp"
        crumbEs="Contacto & Protocolos"
        crumbEn="Contact & Protocols"
        titleEs="Atención, horarios y protocolos"
        titleEn="Concierge, schedules & safety"
        subtitleEs="Coordina tu ciclo del Retiro 5D/4N o tu turno para terapias individuales en Hotel Amas."
        subtitleEn="Schedule your 5-Day Retreat cycle or individual therapy slots at Hotel Amas."
      />

      <section className="bg-[#F6F2EA] py-20 text-[#111110] sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Contact Channels Card (Editable from /admin) */}
            <div className="border border-[#111110]/14 bg-white p-8 lg:col-span-5">
              <h2 className="font-serif-editorial text-3xl text-[#111110]">
                {locale === 'es' ? 'Canales de atención' : 'Direct channels'}
              </h2>

              <div className="mt-6 space-y-5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1D5E52]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#55534D]">
                      {locale === 'es' ? 'Ubicación' : 'Location'}
                    </p>
                    <p className="mt-1 text-[#111110]">{settings.contactLocation[locale]}</p>
                    {settings.contactMapsUrl && (
                      <a
                        href={settings.contactMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-block text-xs font-semibold text-[#1D5E52] underline"
                      >
                        {locale === 'es' ? 'Abrir en Google Maps →' : 'Open in Google Maps →'}
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#1D5E52]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#55534D]">
                      {locale === 'es' ? 'Horarios y Ciclos' : 'Hours & Retreat Cycles'}
                    </p>
                    <p className="mt-1 text-[#111110]">{settings.contactHours[locale]}</p>
                    <p className="mt-1 text-xs text-[#55534D]">
                      {RETREAT_CYCLES.map((c) => c[locale]).join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#1D5E52]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#55534D]">
                      WhatsApp Oficial
                    </p>
                    {hasWhatsapp ? (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-block font-semibold text-[#1D5E52] hover:underline tabular-nums-strict"
                      >
                        +{settings.contactWhatsapp}
                      </a>
                    ) : (
                      <p className="mt-1 text-xs text-[#55534D]">
                        {locale === 'es'
                          ? 'Por configurar desde /admin → Contacto & Google Sheets'
                          : 'To be configured in /admin → Contact & Google Sheets'}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#1D5E52]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#55534D]">
                      {locale === 'es' ? 'Correo Electrónico' : 'Email'}
                    </p>
                    <p className="mt-1 text-[#111110]">
                      {settings.contactEmail ||
                        (locale === 'es' ? 'Por configurar desde /admin' : 'Pending in /admin')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3 border-t border-[#111110]/10 pt-6">
                <LuxuryButton
                  variant="primary"
                  size="md"
                  onClick={() => openBooking({ kind: 'plan', id: 'retiro-conexion-renueva', adults: 1 })}
                >
                  {locale === 'es' ? 'Solicitar reserva web' : 'Submit booking request'}
                </LuxuryButton>
              </div>
            </div>

            {/* FAQs & Safety Protocol */}
            <div className="space-y-6 lg:col-span-7">
              <div className="border border-[#111110]/14 bg-white p-8">
                <h2 className="font-serif-editorial text-3xl text-[#111110]">
                  {locale === 'es' ? 'Preguntas frecuentes y operación' : 'Frequently asked questions'}
                </h2>
                <div className="mt-6 divide-y divide-[#111110]/10">
                  {faqs.map((item, idx) => (
                    <div key={idx} className="py-4 first:pt-0 last:pb-0">
                      <h3 className="text-sm font-semibold text-[#111110]">{item.q}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#55534D]">{item.a}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-3 border border-[#1D5E52]/30 bg-[#EFF7F5] p-6 text-xs leading-relaxed text-[#143D35]">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1D5E52]" />
                <div>
                  <p className="font-semibold">
                    {locale === 'es'
                      ? 'Protocolos de Seguridad y Valoración'
                      : 'Safety & Medical Screening Protocols'}
                  </p>
                  <p className="mt-1">{BRAND_QUOTES.protocolNotice[locale]}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
