'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react';
import { Globe, Coins, Menu, MessageCircle, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { getCopy } from '@/data/i18n';
import { buildWhatsAppUrl } from '@/lib/format';
import { LuxuryButton } from '@/components/LuxuryButton';
import { ClientReviewBanner } from '@/components/ClientPendingMarker';
import { SeasonalBanner } from '@/components/SeasonalDecorations';

const NAV_ROUTES = [
  { href: '/retiro-conexion', es: 'Experiencia 5D', en: '5D Experience', descEs: 'Experiencia de Conexión (5 días / 4 noches)', descEn: 'Connection Experience (5 days / 4 nights)' },
  { href: '/planes', es: 'Planes', en: 'Plans', descEs: 'Experiencia 5D/4N y próximos programas', descEn: '5D/4N Experience & upcoming programs' },
  { href: '/actividades', es: 'Servicios Adicionales', en: 'Add-on Services', descEs: '22 actividades y terapias a la carta', descEn: '22 standalone therapies & circuits' },
  { href: '/experiencias-verdes', es: 'Zonas Verdes', en: 'Green Zones', descEs: 'Caminatas, sonido, fuego y cocina', descEn: 'Forest walks, sound bath & kitchen' },
  { href: '/eventos', es: 'Eventos', en: 'Events', descEs: 'Sesiones grupales y fechas especiales', descEn: 'Group sessions & special dates' },
  { href: '/contacto', es: 'Contacto', en: 'Contact', descEs: 'Ubicación, horarios y protocolos', descEn: 'Location, schedules & safety' },
];

export function Navbar() {
  const pathname = usePathname();
  const { locale, currency, setLocale, setCurrency, plans, openBooking, settings } = useStore();
  const t = getCopy(locale);

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [switchToast, setSwitchToast] = useState('');

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const triggerToast = (msg: string) => {
    setSwitchToast(msg);
    setTimeout(() => setSwitchToast(''), 1800);
  };

  const handleSelectLocale = (next: 'es' | 'en') => {
    if (next === locale) return;
    setLocale(next);
    triggerToast(next === 'en' ? 'Language switched to English' : 'Idioma cambiado a Español');
  };

  const handleSelectCurrency = (next: 'COP' | 'USD') => {
    if (next === currency) return;
    setCurrency(next);
    triggerToast(
      next === 'USD'
        ? locale === 'es'
          ? 'Tarifas mostradas en Dólares (USD)'
          : 'Rates shown in US Dollars (USD)'
        : locale === 'es'
        ? 'Tarifas mostradas en Pesos (COP)'
        : 'Rates shown in Colombian Pesos (COP)'
    );
  };

  const handleQuickBook = () => {
    setMobileOpen(false);
    const defaultPlan = plans.find((p) => p.id === 'retiro-conexion-renueva') || plans[0];
    if (defaultPlan) {
      openBooking({ kind: 'plan', id: defaultPlan.id });
    }
  };

  const waUrl = buildWhatsAppUrl(
    settings.contactWhatsapp,
    locale === 'es'
      ? 'Hola Hotel Amas, quiero consultar disponibilidad para la Experiencia de Conexión (5D/4N) o servicios adicionales.'
      : 'Hello Hotel Amas, I would like to inquire about the 5D/4N Connection Experience or individual services.'
  );

  return (
    <>
      <motion.div
        className="fixed inset-x-0 top-0 z-[65] h-[1.5px] origin-left bg-[#D4A86A]"
        style={{ scaleX }}
        aria-hidden="true"
      />

      <AnimatePresence>
        {switchToast && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="fixed left-1/2 top-20 z-[75] -translate-x-1/2 border border-[#D4A86A]/60 bg-[#0C0C0B]/95 px-5 py-2 text-xs font-medium text-[#EBD2A8] shadow-2xl backdrop-blur-md"
            role="status"
          >
            {switchToast}
          </motion.div>
        )}
      </AnimatePresence>

      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          scrolled
            ? 'bg-[#0C0C0B]/98 backdrop-blur-md border-b border-[#F6F2EA]/14 shadow-[0_8px_28px_rgba(0,0,0,0.35)]'
            : 'bg-gradient-to-b from-[#0C0C0B]/92 via-[#0C0C0B]/60 to-transparent border-b border-[#F6F2EA]/10'
        }`}
      >
        {!scrolled && (
          <>
            <ClientReviewBanner />
            <SeasonalBanner />
          </>
        )}
        <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between gap-2 px-3 sm:h-[74px] sm:gap-4 sm:px-6 lg:px-8 xl:px-10">
          {/* Hotel Amas Brand Wordmark */}
          <Link
            href="/"
            className="group flex min-w-0 shrink-0 items-center gap-2 text-[#F6F2EA] sm:gap-3"
            aria-label="Hotel Amas — Inicio"
          >
            <svg
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="h-5 w-5 shrink-0 text-[#D4A86A] transition-transform duration-500 group-hover:scale-105 sm:h-6 sm:w-6"
            >
              <path d="M14 4L24 23H4L14 4Z" stroke="currentColor" strokeWidth="1.25" />
              <path d="M9.5 16.5H18.5" stroke="#F6F2EA" strokeWidth="1.1" strokeOpacity="0.75" />
              <circle cx="14" cy="12" r="1.3" fill="currentColor" />
            </svg>
            <span className="font-serif-editorial text-[15.5px] font-medium tracking-[0.04em] whitespace-nowrap sm:text-[20px] sm:tracking-[0.06em] xl:text-[21px]">
              HOTEL AMAS
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-6" aria-label="Navegación principal">
            {NAV_ROUTES.map((item) => {
              const isCurrent = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group relative py-1.5 text-[13px] xl:text-[13.5px] whitespace-nowrap transition-colors duration-200 ${
                    isCurrent ? 'font-medium text-[#EBD2A8]' : 'text-[#F6F2EA]/80 hover:text-[#F6F2EA]'
                  }`}
                >
                  <span>{locale === 'es' ? item.es : item.en}</span>
                  {isCurrent ? (
                    <motion.span
                      layoutId="amasDesktopNavIndicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#D4A86A]"
                    />
                  ) : (
                    <span className="absolute bottom-0 left-0 right-0 h-[1.5px] origin-right scale-x-0 bg-[#D4A86A]/75 transition-transform duration-300 ease-out group-hover:origin-left group-hover:scale-x-100" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <div
              className="inline-flex shrink-0 items-center border border-[#F6F2EA]/25 bg-[#0C0C0B]/70 p-0.5"
              role="group"
              aria-label={locale === 'es' ? 'Selector de idioma' : 'Language selector'}
            >
              <span className="hidden xl:flex items-center px-1.5 text-[#D4A86A]" aria-hidden="true">
                <Globe className="h-3.5 w-3.5" strokeWidth={1.6} />
              </span>
              {(['es', 'en'] as const).map((code) => {
                const active = locale === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleSelectLocale(code)}
                    aria-pressed={active}
                    className={`relative px-1.5 py-1 text-[10px] font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer sm:px-2.5 sm:text-[11px] sm:tracking-[0.08em] ${
                      active ? 'text-[#0C0C0B]' : 'text-[#F6F2EA]/65 hover:text-[#F6F2EA]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="amasActiveLocaleChip"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 bg-[#D4A86A]"
                      />
                    )}
                    <span className="relative z-10">{code.toUpperCase()}</span>
                  </button>
                );
              })}
            </div>

            <div
              className="hidden min-[370px]:inline-flex shrink-0 items-center border border-[#F6F2EA]/25 bg-[#0C0C0B]/70 p-0.5 tabular-nums-strict"
              role="group"
              aria-label={locale === 'es' ? 'Selector de moneda' : 'Currency selector'}
            >
              <span className="hidden xl:flex items-center px-1.5 text-[#D4A86A]" aria-hidden="true">
                <Coins className="h-3.5 w-3.5" strokeWidth={1.6} />
              </span>
              {(['COP', 'USD'] as const).map((cur) => {
                const active = currency === cur;
                return (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => handleSelectCurrency(cur)}
                    aria-pressed={active}
                    className={`relative px-1.5 py-1 text-[10px] font-bold tracking-[0.04em] transition-colors cursor-pointer sm:px-2 sm:text-[11px] sm:tracking-[0.06em] ${
                      active ? 'text-[#0C0C0B]' : 'text-[#F6F2EA]/65 hover:text-[#F6F2EA]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="amasActiveCurrencyChip"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 bg-[#F6F2EA]"
                      />
                    )}
                    <span className="relative z-10">{cur}</span>
                  </button>
                );
              })}
            </div>

            <div className="hidden md:block">
              <LuxuryButton variant="gold" size="sm" onClick={handleQuickBook} magnetic={false}>
                {t.nav.bookNow}
              </LuxuryButton>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="btn-press inline-flex shrink-0 lg:hidden items-center justify-center border border-[#F6F2EA]/25 bg-[#0C0C0B]/60 p-1.5 text-[#F6F2EA] hover:border-[#D4A86A] cursor-pointer sm:p-2"
              aria-label={locale === 'es' ? 'Abrir menú' : 'Open menu'}
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Luxury Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-[80] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
          >
            <div
              className="absolute inset-0 bg-[#0C0C0B]/80 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.36, ease: [0.32, 0.72, 0, 1] }}
              className="overscroll-contain-strict absolute right-0 top-0 flex h-full w-[90%] max-w-sm flex-col border-l border-[#F6F2EA]/14 bg-[#0C0C0B] text-[#F6F2EA] shadow-2xl"
              role="dialog"
              aria-modal="true"
              aria-label="Menú móvil Hotel Amas"
            >
              <div className="flex shrink-0 items-center justify-between border-b border-[#F6F2EA]/12 px-6 py-5">
                <Link href="/" onClick={() => setMobileOpen(false)} className="font-serif-editorial text-xl tracking-[0.06em]">
                  HOTEL AMAS
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-1.5 border border-[#F6F2EA]/20 px-3 py-1.5 text-xs text-[#F6F2EA]/85 hover:border-[#D4A86A] cursor-pointer"
                  aria-label="Cerrar menú"
                >
                  <span>{locale === 'es' ? 'Cerrar' : 'Close'}</span>
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#F6F2EA]/10 bg-[#141413] px-6 py-3">
                <div className="inline-flex items-center border border-[#F6F2EA]/20 bg-[#0C0C0B] p-0.5">
                  {(['es', 'en'] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => handleSelectLocale(code)}
                      className={`px-3 py-1 text-[11px] font-bold uppercase cursor-pointer ${
                        locale === code ? 'bg-[#D4A86A] text-[#0C0C0B]' : 'text-[#F6F2EA]/65'
                      }`}
                    >
                      {code === 'es' ? 'Español' : 'English'}
                    </button>
                  ))}
                </div>
                <div className="inline-flex items-center border border-[#F6F2EA]/20 bg-[#0C0C0B] p-0.5 tabular-nums-strict">
                  {(['COP', 'USD'] as const).map((cur) => (
                    <button
                      key={cur}
                      type="button"
                      onClick={() => handleSelectCurrency(cur)}
                      className={`px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                        currency === cur ? 'bg-[#F6F2EA] text-[#0C0C0B]' : 'text-[#F6F2EA]/65'
                      }`}
                    >
                      {cur}
                    </button>
                  ))}
                </div>
              </div>

              <nav className="overscroll-contain-strict flex-1 overflow-y-auto px-6 py-5">
                <div className="divide-y divide-[#F6F2EA]/10">
                  <motion.div
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.28, delay: 0.04, ease: [0.23, 1, 0.32, 1] }}
                  >
                    <Link
                      href="/"
                      onClick={() => setMobileOpen(false)}
                      className={`btn-press block py-3.5 ${pathname === '/' ? 'text-[#EBD2A8]' : 'text-[#F6F2EA]'}`}
                    >
                      <span className="font-serif-editorial text-[26px] leading-tight">
                        {locale === 'es' ? 'Inicio' : 'Home'}
                      </span>
                      <span className="mt-0.5 block text-xs text-[#F6F2EA]/55">
                        {locale === 'es' ? 'Hotel Amas · Portada' : 'Hotel Amas · Home'}
                      </span>
                    </Link>
                  </motion.div>

                  {NAV_ROUTES.map((item, idx) => {
                    const active = pathname === item.href;
                    return (
                      <motion.div
                        key={item.href}
                        initial={{ opacity: 0, x: 14 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.28,
                          delay: 0.07 + idx * 0.035,
                          ease: [0.23, 1, 0.32, 1],
                        }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className={`btn-press block py-3.5 ${active ? 'text-[#EBD2A8]' : 'text-[#F6F2EA]'}`}
                        >
                          <span className="font-serif-editorial text-[26px] leading-tight">
                            {locale === 'es' ? item.es : item.en}
                          </span>
                          <span className="mt-0.5 block text-xs text-[#F6F2EA]/55">
                            {locale === 'es' ? item.descEs : item.descEn}
                          </span>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </nav>

              <div className="shrink-0 space-y-3 border-t border-[#F6F2EA]/12 bg-[#141413] px-6 py-5">
                <LuxuryButton
                  variant="gold"
                  size="md"
                  onClick={handleQuickBook}
                  className="w-full"
                  magnetic={false}
                >
                  {t.nav.bookNow}
                </LuxuryButton>
                <div className="flex items-center justify-between pt-1 text-xs text-[#F6F2EA]/65">
                  <a
                    href={waUrl}
                    target={settings.contactWhatsapp ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#EBD2A8] hover:underline"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>{settings.contactWhatsapp ? `+${settings.contactWhatsapp}` : 'WhatsApp (en /admin)'}</span>
                  </a>
                  <Link href="/admin" onClick={() => setMobileOpen(false)} className="hover:text-white">
                    Admin
                  </Link>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
