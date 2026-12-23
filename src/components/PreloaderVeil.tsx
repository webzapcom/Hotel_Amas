'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useStore } from '@/context/StoreContext';
import type { DecorationTheme } from '@/types/amas';

type RevealStyle =
  | 'shutter-vertical'
  | 'theater-curtain'
  | 'diagonal-slash'
  | 'envelope-split'
  | 'quad-burst'
  | 'petal-slats'
  | 'stage-equalizer';

interface PreloaderSpec {
  panelBg: string;
  accent: string;
  secondary: string;
  seamColor: string;
  reveal: RevealStyle;
  editionEs: string;
  editionEn: string;
  kickerEs: string;
  kickerEn: string;
}

const PRELOADER_SPECS: Record<DecorationTheme, PreloaderSpec> = {
  none: {
    panelBg: '#0C0C0B',
    accent: '#D4A86A',
    secondary: '#2A7D6B',
    seamColor: 'rgba(212,168,106,0.16)',
    reveal: 'shutter-vertical',
    editionEs: 'Experiencia de Conexión',
    editionEn: 'Connection Experience',
    kickerEs: 'Experiencia 5 Días · Termales, Hielo & Naturaleza',
    kickerEn: '5-Day Experience · Thermal, Ice Contrast & Nature',
  },
  christmas: {
    panelBg: '#06130D',
    accent: '#E6C373',
    secondary: '#C9303E',
    seamColor: 'rgba(230,195,115,0.45)',
    reveal: 'theater-curtain',
    editionEs: 'Edición Navidad en Hotel Amas',
    editionEn: 'Christmas Sanctuary Edition',
    kickerEs: 'Bienestar, Termales & Luz en la Montaña',
    kickerEn: 'Wellness, Thermal Waters & Mountain Lights',
  },
  halloween: {
    panelBg: '#0B0713',
    accent: '#FFA75E',
    secondary: '#E66E24',
    seamColor: 'rgba(230,110,36,0.5)',
    reveal: 'diagonal-slash',
    editionEs: 'Edición Halloween Nocturno',
    editionEn: 'Halloween Nocturnal Edition',
    kickerEs: 'Luna Llena, Fuego & Vapor Nocturno',
    kickerEn: 'Full Moon, Fire Circle & Night Steam',
  },
  valentine: {
    panelBg: '#16070D',
    accent: '#F4B4C7',
    secondary: '#C93862',
    seamColor: 'rgba(244,180,199,0.45)',
    reveal: 'envelope-split',
    editionEs: 'Especial San Valentín & Parejas',
    editionEn: 'Valentine’s & Couples Edition',
    kickerEs: 'Jacuzzi Herbal, Masajes & Velas',
    kickerEn: 'Herbal Jacuzzi, Massages & Candlelight',
  },
  newyear: {
    panelBg: '#06070C',
    accent: '#ECC669',
    secondary: '#FFF1C2',
    seamColor: 'rgba(236,198,105,0.45)',
    reveal: 'quad-burst',
    editionEs: 'Celebración de Fin de Año',
    editionEn: 'New Year’s Celebration',
    kickerEs: 'Renueva tu cuerpo para un nuevo ciclo',
    kickerEn: 'Renew your body for the year ahead',
  },
  mothersday: {
    panelBg: '#150D15',
    accent: '#F2B4C8',
    secondary: '#B94B72',
    seamColor: 'rgba(242,180,200,0.35)',
    reveal: 'petal-slats',
    editionEs: 'Especial Día de la Madre',
    editionEn: 'Mother’s Day Special',
    kickerEs: 'Descanso Real, Tratamientos & Naturaleza',
    kickerEn: 'Deep Rest, Holistic Care & Nature',
  },
  event_night: {
    panelBg: '#070915',
    accent: '#F0B254',
    secondary: '#2FA894',
    seamColor: 'rgba(240,178,84,0.3)',
    reveal: 'stage-equalizer',
    editionEs: 'Sesión Especial & Baño de Sonido',
    editionEn: 'Sound Bath & Special Gathering',
    kickerEs: 'Armonización Sonora & Círculo de Fuego',
    kickerEn: 'Harmonic Sound & Evening Fire Circle',
  },
  custom: {
    panelBg: '#0C0C0B',
    accent: '#D4A86A',
    secondary: '#F6F2EA',
    seamColor: 'rgba(212,168,106,0.45)',
    reveal: 'diagonal-slash',
    editionEs: 'Edición Especial · Hotel Amas',
    editionEn: 'Hotel Amas Special Edition',
    kickerEs: 'Renueva tu cuerpo, calma tu mente',
    kickerEn: 'Renew your body, calm your mind',
  },
};

const LUXURY_EASE: [number, number, number, number] = [0.77, 0, 0.175, 1];

function CurtainPanels({
  reveal,
  panelBg,
  accent,
  secondary,
  seamColor,
  exiting,
}: {
  reveal: RevealStyle;
  panelBg: string;
  accent: string;
  secondary: string;
  seamColor: string;
  exiting: boolean;
}) {
  if (reveal === 'shutter-vertical') {
    const cols = [0, 1, 2, 3, 4];
    return (
      <div className="pointer-events-none absolute inset-0 grid grid-cols-5">
        {cols.map((i) => (
          <motion.div
            key={i}
            initial={{ y: '0%' }}
            animate={exiting ? { y: '-102%' } : { y: '0%' }}
            transition={{ duration: 0.68, delay: exiting ? i * 0.055 : 0, ease: LUXURY_EASE }}
            className="h-full w-full border-r last:border-r-0"
            style={{ backgroundColor: panelBg, borderColor: seamColor }}
          />
        ))}
      </div>
    );
  }

  if (reveal === 'theater-curtain') {
    return (
      <div className="pointer-events-none absolute inset-0 grid grid-cols-2">
        <motion.div
          initial={{ x: '0%' }}
          animate={exiting ? { x: '-102%' } : { x: '0%' }}
          transition={{ duration: 0.72, ease: LUXURY_EASE }}
          className="h-full w-full border-r-2"
          style={{
            background: `linear-gradient(135deg, ${panelBg} 0%, #0D261B 100%)`,
            borderColor: seamColor,
          }}
        />
        <motion.div
          initial={{ x: '0%' }}
          animate={exiting ? { x: '102%' } : { x: '0%' }}
          transition={{ duration: 0.72, ease: LUXURY_EASE }}
          className="h-full w-full border-l-2"
          style={{
            background: `linear-gradient(225deg, ${panelBg} 0%, #0D261B 100%)`,
            borderColor: seamColor,
          }}
        />
      </div>
    );
  }

  if (reveal === 'diagonal-slash') {
    return (
      <div className="pointer-events-none absolute inset-0">
        <motion.div
          initial={{ x: '0%', y: '0%' }}
          animate={exiting ? { x: '-105%', y: '-105%' } : { x: '0%', y: '0%' }}
          transition={{ duration: 0.72, ease: LUXURY_EASE }}
          className="absolute inset-0"
          style={{
            background: `linear-gradient(135deg, ${panelBg} 0%, ${secondary}28 100%)`,
            clipPath: 'polygon(0 0, 100% 0, 0 100%)',
          }}
        />
        <motion.div
          initial={{ x: '0%', y: '0%' }}
          animate={exiting ? { x: '105%', y: '105%' } : { x: '0%', y: '0%' }}
          transition={{ duration: 0.72, ease: LUXURY_EASE }}
          className="absolute inset-0"
          style={{
            backgroundColor: panelBg,
            clipPath: 'polygon(100% 0, 100% 100%, 0 100%)',
          }}
        />
        <motion.div
          initial={{ opacity: 0.55 }}
          animate={{ opacity: exiting ? 0 : 0.55 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0"
          style={{
            background: `linear-gradient(135deg, transparent 49.7%, ${accent} 50%, transparent 50.3%)`,
          }}
        />
      </div>
    );
  }

  if (reveal === 'envelope-split') {
    return (
      <div className="pointer-events-none absolute inset-0 grid grid-rows-2">
        <motion.div
          initial={{ y: '0%' }}
          animate={exiting ? { y: '-102%' } : { y: '0%' }}
          transition={{ duration: 0.7, ease: LUXURY_EASE }}
          className="h-full w-full border-b"
          style={{
            background: `linear-gradient(180deg, ${panelBg} 0%, #260B17 100%)`,
            borderColor: seamColor,
          }}
        />
        <motion.div
          initial={{ y: '0%' }}
          animate={exiting ? { y: '102%' } : { y: '0%' }}
          transition={{ duration: 0.7, ease: LUXURY_EASE }}
          className="h-full w-full border-t"
          style={{
            background: `linear-gradient(0deg, ${panelBg} 0%, #260B17 100%)`,
            borderColor: seamColor,
          }}
        />
      </div>
    );
  }

  if (reveal === 'quad-burst') {
    const quads = [
      { id: 'tl', exit: { x: '-105%', y: '-105%' }, border: 'border-r border-b' },
      { id: 'tr', exit: { x: '105%', y: '-105%' }, border: 'border-l border-b' },
      { id: 'bl', exit: { x: '-105%', y: '105%' }, border: 'border-r border-t' },
      { id: 'br', exit: { x: '105%', y: '105%' }, border: 'border-l border-t' },
    ];
    return (
      <div className="pointer-events-none absolute inset-0 grid grid-cols-2 grid-rows-2">
        {quads.map((q) => (
          <motion.div
            key={q.id}
            initial={{ x: '0%', y: '0%' }}
            animate={exiting ? q.exit : { x: '0%', y: '0%' }}
            transition={{ duration: 0.72, ease: LUXURY_EASE }}
            className={`h-full w-full ${q.border}`}
            style={{ backgroundColor: panelBg, borderColor: seamColor }}
          />
        ))}
      </div>
    );
  }

  if (reveal === 'petal-slats') {
    const rows = [0, 1, 2, 3];
    return (
      <div className="pointer-events-none absolute inset-0 grid grid-rows-4">
        {rows.map((r) => (
          <motion.div
            key={r}
            initial={{ x: '0%' }}
            animate={exiting ? { x: r % 2 === 0 ? '-103%' : '103%' } : { x: '0%' }}
            transition={{ duration: 0.68, delay: exiting ? r * 0.055 : 0, ease: LUXURY_EASE }}
            className="h-full w-full border-b last:border-b-0"
            style={{
              background: r % 2 === 0 ? panelBg : '#1E111E',
              borderColor: seamColor,
            }}
          />
        ))}
      </div>
    );
  }

  const bars = [
    { id: 0, delay: 0.16, color: accent },
    { id: 1, delay: 0.08, color: secondary },
    { id: 2, delay: 0, color: accent },
    { id: 3, delay: 0, color: secondary },
    { id: 4, delay: 0.08, color: accent },
    { id: 5, delay: 0.16, color: secondary },
  ];
  return (
    <div className="pointer-events-none absolute inset-0 grid grid-cols-6">
      {bars.map((b) => (
        <motion.div
          key={b.id}
          initial={{ y: '0%' }}
          animate={exiting ? { y: '-104%' } : { y: '0%' }}
          transition={{ duration: 0.66, delay: exiting ? b.delay : 0, ease: LUXURY_EASE }}
          className="relative h-full w-full border-r last:border-r-0"
          style={{ backgroundColor: panelBg, borderColor: seamColor }}
        >
          <span
            className="absolute inset-x-0 bottom-0 h-1.5"
            style={{ backgroundColor: b.color, opacity: 0.8 }}
          />
        </motion.div>
      ))}
    </div>
  );
}

export function PreloaderVeil() {
  const { settings, locale } = useStore();
  const reduceMotion = useReducedMotion();

  const [mounted, setMounted] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [progress, setProgress] = useState(0);

  const activeTheme: DecorationTheme = settings.decorationTheme || 'none';
  const customHex = settings.customAccentHex || '#D4A86A';

  useEffect(() => {
    if (reduceMotion) return;
    try {
      const lastSeenTheme = sessionStorage.getItem('amas_veil_last_theme');
      if (lastSeenTheme === activeTheme) return;
      sessionStorage.setItem('amas_veil_last_theme', activeTheme);
    } catch {
      // continue if sessionStorage unavailable
    }

    setMounted(true);
    setExiting(false);
    setProgress(0);

    const startTime = performance.now();
    const fillDuration = 1050;
    let rafId = 0;
    let closeTimer: ReturnType<typeof setTimeout> | null = null;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / fillDuration);
      const eased = 1 - Math.pow(1 - t, 2.4);
      const pct = Math.round(eased * 100);
      setProgress(pct);

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setExiting(true);
        closeTimer = setTimeout(() => {
          setMounted(false);
        }, 820);
      }
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      if (closeTimer) clearTimeout(closeTimer);
    };
  }, [activeTheme, reduceMotion]);

  if (!mounted) return null;

  const spec = PRELOADER_SPECS[activeTheme];
  const accent = activeTheme === 'custom' ? customHex : spec.accent;
  const secondary = activeTheme === 'custom' ? customHex : spec.secondary;
  const seamColor = activeTheme === 'custom' ? `${customHex}66` : spec.seamColor;

  const editionText =
    activeTheme === 'custom' && settings.bannerText?.[locale]?.trim()
      ? settings.bannerText[locale]
      : locale === 'en'
      ? spec.editionEn
      : spec.editionEs;

  const kickerText = locale === 'en' ? spec.kickerEn : spec.kickerEs;

  const cornerCounter =
    activeTheme === 'newyear'
      ? progress < 34
        ? '03'
        : progress < 68
        ? '02'
        : progress < 96
        ? '01'
        : '00'
      : activeTheme === 'none'
      ? `0${Math.min(5, Math.max(1, Math.ceil((progress / 100) * 5)))}D`
      : `${String(progress).padStart(2, '0')}`;

  return (
    <AnimatePresence>
      {mounted && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[100] overflow-hidden select-none text-[#F6F2EA]"
        >
          <CurtainPanels
            reveal={spec.reveal}
            panelBg={spec.panelBg}
            accent={accent}
            secondary={secondary}
            seamColor={seamColor}
            exiting={exiting}
          />

          <motion.div
            animate={exiting ? { opacity: 0, scale: 0.96 } : { opacity: 1, scale: 1 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full flex-col justify-between p-6 sm:p-10"
          >
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em]">
              <span style={{ color: accent }}>{editionText}</span>
              <button
                type="button"
                onClick={() => {
                  setExiting(true);
                  setTimeout(() => setMounted(false), 680);
                }}
                className="pointer-events-auto cursor-pointer text-[#F6F2EA]/55 hover:text-[#F6F2EA] transition-colors"
              >
                {locale === 'en' ? 'Skip' : 'Saltar'}
              </button>
            </div>

            <div className="flex flex-col items-center justify-center text-center">
              <div className="relative inline-block">
                <p
                  className="font-serif-editorial text-[clamp(2.9rem,9vw,7.4rem)] leading-none tracking-[0.1em] text-transparent"
                  style={{
                    WebkitTextStroke: `1px ${accent}52`,
                  }}
                >
                  HOTEL AMAS
                </p>

                <p
                  className="pointer-events-none absolute inset-0 font-serif-editorial text-[clamp(2.9rem,9vw,7.4rem)] leading-none tracking-[0.1em]"
                  style={{
                    color: accent,
                    clipPath: `inset(${100 - progress}% 0 0 0)`,
                  }}
                >
                  HOTEL AMAS
                </p>
              </div>

              <p className="mt-4 text-xs tracking-[0.22em] uppercase text-[#F6F2EA]/68 sm:text-sm">
                {kickerText}
              </p>
            </div>

            <div className="flex items-end justify-between">
              <p className="text-[11px] tracking-[0.16em] uppercase text-[#F6F2EA]/50">
                {locale === 'es' ? 'Bienestar Integral' : 'Integral Wellness'}
              </p>
              <p
                className="font-serif-editorial text-5xl leading-none tabular-nums-strict sm:text-7xl"
                style={{ color: accent }}
              >
                {cornerCounter}
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
