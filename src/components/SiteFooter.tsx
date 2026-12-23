'use client';

import React from 'react';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { getCopy } from '@/data/i18n';
import { buildWhatsAppUrl } from '@/lib/format';
import { PendingInlineText } from '@/components/ClientPendingMarker';

export function SiteFooter() {
  const { locale, settings } = useStore();
  const t = getCopy(locale);

  const hasWhatsapp = Boolean((settings.contactWhatsapp || '').replace(/[^0-9]/g, ''));
  const waUrl = buildWhatsAppUrl(
    settings.contactWhatsapp,
    locale === 'es' ? 'Hola Hotel Amas, quiero más información.' : 'Hello Hotel Amas, I need more information.'
  );

  return (
    <footer className="obsidian-surface relative overflow-hidden border-t border-[#F6F2EA]/12 pt-20 pb-36 text-[#F6F2EA] sm:pb-24">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="grid grid-cols-1 gap-12 border-b border-[#F6F2EA]/12 pb-16 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="font-serif-editorial text-2xl tracking-[0.06em]">HOTEL AMAS</p>
            <div className="mt-2">
              <PendingInlineText text="FALTA LOGO OFICIAL (PNG/SVG) SI TIENEN" tone="dark" />
            </div>
            <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-[#F6F2EA]/68">
              {t.footer.tagline}
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-[13px] font-medium text-[#D4A86A]">{t.footer.navTitle}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F6F2EA]/75">
              <li><Link href="/retiro-conexion" className="link-underline hover:text-white">{t.nav.retreat}</Link></li>
              <li><Link href="/planes" className="link-underline hover:text-white">{t.nav.plans}</Link></li>
              <li><Link href="/actividades" className="link-underline hover:text-white">{t.nav.activities}</Link></li>
              <li><Link href="/experiencias-verdes" className="link-underline hover:text-white">{t.nav.green}</Link></li>
              <li><Link href="/eventos" className="link-underline hover:text-white">{t.nav.events}</Link></li>
              <li><Link href="/contacto" className="link-underline hover:text-white">{t.nav.contact}</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-[13px] font-medium text-[#D4A86A]">{t.footer.contactTitle}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F6F2EA]/75">
              <li>
                {hasWhatsapp ? (
                  <a href={waUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white tabular-nums-strict">
                    WhatsApp: +{settings.contactWhatsapp}
                  </a>
                ) : (
                  <PendingInlineText text="FALTA WHATSAPP OFICIAL" tone="dark" />
                )}
              </li>
              <li>
                {settings.contactEmail ? (
                  <a href={`mailto:${settings.contactEmail}`} className="hover:text-white">
                    {settings.contactEmail}
                  </a>
                ) : (
                  <PendingInlineText text="FALTA CORREO OFICIAL" tone="dark" />
                )}
              </li>
              <li className="text-xs leading-relaxed text-[#F6F2EA]/60">
                {settings.contactLocation.es.toLowerCase().includes('por confirmar') ? (
                  <PendingInlineText text="FALTA DIRECCIÓN Y GOOGLE MAPS" tone="dark" />
                ) : (
                  settings.contactLocation[locale]
                )}
              </li>
              <li>
                <PendingInlineText text="FALTAN REDES SOCIALES (IG / FB / TIKTOK)" tone="dark" />
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[13px] font-medium text-[#D4A86A]">{t.footer.legalTitle}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F6F2EA]/75">
              <li>
                <Link href="/contacto" className="link-underline hover:text-white">
                  {locale === 'es' ? 'Protocolos y Horarios' : 'Protocols & Hours'}
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  href="/admin"
                  className="btn-editorial inline-flex items-center gap-2 border border-[#F6F2EA]/20 px-3.5 py-2 text-xs text-[#F6F2EA]/80 hover:border-[#D4A86A] hover:text-[#EBD2A8]"
                >
                  <Lock className="h-3 w-3" />
                  <span>{t.footer.adminAccess}</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div
          className="select-none py-10 text-center font-serif-editorial text-[clamp(38px,12.2vw,184px)] font-normal leading-none tracking-[0.04em] text-[#F6F2EA]/[0.055]"
          aria-hidden="true"
        >
          HOTEL AMAS
        </div>

        <div className="flex flex-col items-center justify-between gap-2 text-xs text-[#F6F2EA]/48 sm:flex-row">
          <p>{t.footer.rights}</p>
          <p>{settings.contactLocation[locale]}</p>
        </div>
      </div>
    </footer>
  );
}
