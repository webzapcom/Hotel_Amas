'use client';

import React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { useStore } from '@/context/StoreContext';
import { ThermalCanvas } from '@/components/ThermalCanvas';
import { EASE_LUXURY, EASE_OUT, MotionLineReveal } from '@/components/MotionPrimitives';
import { PendingPhotoTag } from '@/components/ClientPendingMarker';

interface SubpageHeroProps {
  image: string;
  titleEs: string;
  titleEn: string;
  subtitleEs: string;
  subtitleEn: string;
  crumbEs: string;
  crumbEn: string;
}

export function SubpageHero({
  image,
  titleEs,
  titleEn,
  subtitleEs,
  subtitleEn,
  crumbEs,
  crumbEn,
}: SubpageHeroProps) {
  const { locale } = useStore();
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative flex min-h-[58svh] w-full flex-col justify-end overflow-hidden bg-[#0C0C0B] pt-32 pb-14 text-[#F6F2EA] sm:min-h-[64svh] sm:pb-20">
      <motion.img
        src={image}
        alt={locale === 'es' ? titleEs : titleEn}
        initial={reduceMotion ? false : { scale: 1.05, opacity: 0.45 }}
        animate={{ scale: 1, opacity: 0.6 }}
        transition={{ duration: 1.05, ease: EASE_LUXURY }}
        className="absolute inset-0 h-full w-full object-cover object-center"
        fetchPriority="high"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0C0C0B]/74 via-[#0C0C0B]/36 to-[#0C0C0B]" />
      <ThermalCanvas className="opacity-70" />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-10">
        <div className="mb-4">
          <PendingPhotoTag
            label={`FOTO PROVISIONAL · Enviar foto real horizontal (${crumbEs})`}
            position="inline"
          />
        </div>
        <motion.nav
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="mb-5 flex items-center gap-2.5 text-xs text-[#EBD2A8]"
          aria-label="Breadcrumb"
        >
          <Link href="/" className="link-underline hover:text-[#F6F2EA]">
            {locale === 'es' ? 'Inicio' : 'Home'}
          </Link>
          <span className="text-[#F6F2EA]/35">/</span>
          <span className="text-[#F6F2EA]/80">{locale === 'es' ? crumbEs : crumbEn}</span>
        </motion.nav>

        <h1 className="max-w-4xl font-serif-editorial text-[34px] min-[390px]:text-[40px] font-normal leading-[1] tracking-[-0.03em] text-[#F6F2EA] sm:text-[64px] lg:text-[84px] text-balance break-words">
          <MotionLineReveal delay={0.05}>
            {locale === 'es' ? titleEs : titleEn}
          </MotionLineReveal>
        </h1>

        <motion.p
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.16, ease: EASE_OUT }}
          className="mt-5 max-w-2xl text-[15.5px] leading-[1.68] text-[#F6F2EA]/80 sm:text-[17px]"
        >
          {locale === 'es' ? subtitleEs : subtitleEn}
        </motion.p>
      </div>
    </section>
  );
}
