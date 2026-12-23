'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Snowflake,
  Heart,
  Flame,
  PartyPopper,
  Flower2,
  Music,
} from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { useStore } from '@/context/StoreContext';
import type { DecorationTheme } from '@/types/amas';

const BANNER_CONFIG: Record<
  Exclude<DecorationTheme, 'none'>,
  {
    bannerBg: string;
    border: string;
    labelEs: string;
    labelEn: string;
  }
> = {
  christmas: {
    bannerBg: 'linear-gradient(90deg, #06130D 0%, #8F1E2C 50%, #06130D 100%)',
    border: 'rgba(230, 195, 115, 0.55)',
    labelEs: 'Navidad en Hotel Amas · Experiencia de Conexión, termales e infusiones cálidas',
    labelEn: 'Christmas at Hotel Amas · Connection Experience, thermal pools & warm herbal rituals',
  },
  halloween: {
    bannerBg: 'linear-gradient(90deg, #0B0713 0%, #63220E 50%, #0B0713 100%)',
    border: 'rgba(230, 110, 36, 0.58)',
    labelEs: 'Edición Nocturna en Hotel Amas · Baño de sonido, fogata y contraste térmico',
    labelEn: 'Nocturnal Edition at Hotel Amas · Sound bath, firepit & cold-heat contrast',
  },
  valentine: {
    bannerBg: 'linear-gradient(90deg, #16070D 0%, #831A3F 50%, #16070D 100%)',
    border: 'rgba(244, 180, 199, 0.54)',
    labelEs: 'Especial Parejas Hotel Amas · Jacuzzi con infusión herbal y masajes de 50 min',
    labelEn: 'Couples Edition · Herbal thermal jacuzzi & 50-min personalized massages',
  },
  newyear: {
    bannerBg: 'linear-gradient(90deg, #06070C 0%, #3F2F11 50%, #06070C 100%)',
    border: 'rgba(236, 198, 105, 0.62)',
    labelEs: 'Celebración de Fin de Año · Experiencia de Conexión para comenzar el año en equilibrio',
    labelEn: 'New Year’s Celebration · Connection Experience to begin the year balanced',
  },
  mothersday: {
    bannerBg: 'linear-gradient(90deg, #150D15 0%, #682848 50%, #150D15 100%)',
    border: 'rgba(242, 180, 200, 0.54)',
    labelEs: 'Especial Día de la Madre · Regala bienestar integral en Hotel Amas',
    labelEn: 'Mother’s Day Special · Gift holistic renewal at Hotel Amas',
  },
  event_night: {
    bannerBg: 'linear-gradient(90deg, #070915 0%, #3B2810 50%, #070915 100%)',
    border: 'rgba(240, 178, 84, 0.56)',
    labelEs: 'Noche Especial · Baño de sonido, respiración consciente y círculo de fuego',
    labelEn: 'Special Night · Harmonic sound bath, breathwork & evening fire circle',
  },
  custom: {
    bannerBg: 'linear-gradient(90deg, #0C0C0B 0%, #262016 50%, #0C0C0B 100%)',
    border: 'rgba(212, 168, 106, 0.52)',
    labelEs: 'Temporada Especial en Hotel Amas',
    labelEn: 'Special Season at Hotel Amas',
  },
};

function ChristmasSnowCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let w = 0;
    let h = 0;
    const pickEdgeX = (width: number) => {
      const band = Math.max(72, width * 0.135);
      return Math.random() < 0.5 ? Math.random() * band : width - Math.random() * band;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const flakes = Array.from({ length: 36 }, (_, i) => ({
      x: pickEdgeX(w),
      y: Math.random() * h,
      r: i % 3 === 0 ? 3.2 + Math.random() * 2.2 : 1.2 + Math.random() * 1.6,
      vy: 0.45 + Math.random() * 0.9,
      drift: (Math.random() - 0.5) * 0.28,
      phase: Math.random() * Math.PI * 2,
      gold: i % 5 === 0,
    }));

    const tick = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      const band = Math.max(78, w * 0.145);
      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.drift + Math.sin(now * 0.001 + f.phase) * 0.26;
        if (f.y > h + 10 || (f.x > band && f.x < w - band)) {
          f.y = -8;
          f.x = pickEdgeX(w);
        }
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.1);
        g.addColorStop(0, f.gold ? 'rgba(245,213,139,0.9)' : 'rgba(255,253,250,0.95)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reduceMotion]);

  if (reduceMotion) return null;
  return <canvas ref={ref} className="seasonal-edge-mask pointer-events-none absolute inset-0 h-full w-full" />;
}

function ChristmasScene() {
  const baubles = Array.from({ length: 11 }, (_, i) => i);
  const edgeFlakes = [
    { id: 1, left: '2.2%', size: 22, delay: '-1s', duration: '12s', gold: true },
    { id: 2, left: '6.8%', size: 16, delay: '-5.4s', duration: '15s', gold: false },
    { id: 3, left: '4.1%', size: 19, delay: '-8.8s', duration: '13.5s', gold: false },
    { id: 4, left: '9.4%', size: 15, delay: '-3.1s', duration: '16s', gold: true },
    { id: 5, left: '96.5%', size: 22, delay: '-2.2s', duration: '12.5s', gold: true },
    { id: 6, left: '92.4%', size: 17, delay: '-6.5s', duration: '14.8s', gold: false },
    { id: 7, left: '94.8%', size: 19, delay: '-9.6s', duration: '13.2s', gold: false },
    { id: 8, left: '89.6%', size: 15, delay: '-4.2s', duration: '15.8s', gold: true },
  ];

  return (
    <>
      <ChristmasSnowCanvas />
      <div
        className="absolute inset-x-0 top-[74px] h-28"
        style={{
          background:
            'radial-gradient(ellipse 80% 100% at 50% 0%, rgba(179,38,52,0.18), transparent 72%)',
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-[74px] overflow-hidden">
        <svg viewBox="0 0 1440 46" preserveAspectRatio="none" className="h-9 w-full">
          <path
            d="M0,4 Q180,34 360,8 Q540,28 720,8 Q900,28 1080,8 Q1260,34 1440,4"
            fill="none"
            stroke="#1B5A3C"
            strokeWidth="5.5"
          />
          <path
            d="M0,4 Q180,34 360,8 Q540,28 720,8 Q900,28 1080,8 Q1260,34 1440,4"
            fill="none"
            stroke="#E6C373"
            strokeWidth="1.2"
            strokeDasharray="4 9"
          />
        </svg>
        <div className="absolute inset-x-8 top-1 flex justify-between sm:inset-x-14">
          {baubles.map((idx) => {
            const isRed = idx % 2 === 0;
            return (
              <div
                key={idx}
                className="seasonal-sway flex flex-col items-center"
                style={{
                  animationDelay: `${idx * 0.3}s`,
                  marginTop: `${Math.abs(Math.sin((idx / 10) * Math.PI * 4)) * 9}px`,
                }}
              >
                <span className="h-2.5 w-[1px] bg-[#E6C373]/65" />
                <span
                  className="block rounded-full"
                  style={{
                    width: isRed ? 9 : 7,
                    height: isRed ? 9 : 7,
                    background: isRed
                      ? 'radial-gradient(circle at 30% 30%, #FF8E99, #9E1B2A)'
                      : '#FFF0C2',
                    boxShadow: `0 0 12px 2px ${isRed ? '#C9303E' : '#F6D58E'}`,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      <svg
        width="180"
        height="135"
        viewBox="0 0 180 135"
        fill="none"
        className="pointer-events-none absolute bottom-0 left-0 hidden opacity-85 sm:block"
      >
        <path d="M24 135 L52 56 L80 135 Z" fill="#0B261A" stroke="#E6C373" strokeOpacity="0.4" strokeWidth="1" />
        <path d="M62 135 L86 74 L110 135 Z" fill="#103323" stroke="#E6C373" strokeOpacity="0.35" strokeWidth="1" />
        <path d="M0 135 L20 82 L40 135 Z" fill="#081C13" />
        <path d="M52 56 L44 76 Q52 72 60 76 Z" fill="#F4F7F4" fillOpacity="0.7" />
        <path d="M86 74 L79 90 Q86 87 93 90 Z" fill="#F4F7F4" fillOpacity="0.55" />
        <circle cx="52" cy="52" r="2.6" fill="#F5D58B" />
      </svg>
      <svg
        width="180"
        height="135"
        viewBox="0 0 180 135"
        fill="none"
        className="pointer-events-none absolute bottom-0 right-0 hidden -scale-x-100 opacity-85 sm:block"
      >
        <path d="M24 135 L52 56 L80 135 Z" fill="#0B261A" stroke="#E6C373" strokeOpacity="0.4" strokeWidth="1" />
        <path d="M62 135 L86 74 L110 135 Z" fill="#103323" stroke="#E6C373" strokeOpacity="0.35" strokeWidth="1" />
        <path d="M0 135 L20 82 L40 135 Z" fill="#081C13" />
        <path d="M52 56 L44 76 Q52 72 60 76 Z" fill="#F4F7F4" fillOpacity="0.7" />
        <circle cx="52" cy="52" r="2.6" fill="#F5D58B" />
      </svg>

      <div className="seasonal-edge-mask absolute inset-0">
        {edgeFlakes.map((f) => (
          <span
            key={f.id}
            className="seasonal-particle-fall"
            style={{ left: f.left, animationDelay: f.delay, animationDuration: f.duration }}
          >
            <svg
              width={f.size}
              height={f.size}
              viewBox="0 0 24 24"
              fill="none"
              stroke={f.gold ? '#F5D58B' : 'rgba(255,253,248,0.9)'}
              strokeWidth="1.4"
              strokeLinecap="round"
            >
              <line x1="12" y1="2" x2="12" y2="22" />
              <line x1="3.3" y1="7" x2="20.7" y2="17" />
              <line x1="20.7" y1="7" x2="3.3" y2="17" />
              <polyline points="9.5 4.8 12 7.3 14.5 4.8" />
              <polyline points="9.5 19.2 12 16.7 14.5 19.2" />
            </svg>
          </span>
        ))}
      </div>
    </>
  );
}

function HalloweenEmbersCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let w = 0;
    let h = 0;
    const pickEdgeX = (width: number) => {
      const band = Math.max(68, width * 0.13);
      return Math.random() < 0.5 ? Math.random() * band : width - Math.random() * band;
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const embers = Array.from({ length: 28 }, () => ({
      x: pickEdgeX(w),
      y: Math.random() * h,
      r: 1.4 + Math.random() * 2.8,
      vy: -(0.55 + Math.random() * 1.15),
      phase: Math.random() * Math.PI * 2,
    }));

    const tick = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      const band = Math.max(76, w * 0.14);
      for (const e of embers) {
        e.y += e.vy;
        e.x += Math.sin(now * 0.002 + e.phase) * 0.45;
        if (e.y < -12 || (e.x > band && e.x < w - band)) {
          e.y = h + 8;
          e.x = pickEdgeX(w);
        }
        const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 2.8);
        g.addColorStop(0, 'rgba(255,176,94,0.95)');
        g.addColorStop(0.5, 'rgba(230,110,36,0.45)');
        g.addColorStop(1, 'rgba(230,110,36,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reduceMotion]);

  if (reduceMotion) return null;
  return <canvas ref={ref} className="seasonal-edge-mask pointer-events-none absolute inset-0 h-full w-full" />;
}

function HalloweenScene() {
  const highBats = [
    { id: 1, top: '4.5vh', delay: '-2s', duration: '15s', size: 34 },
    { id: 2, top: '8.5vh', delay: '-8.2s', duration: '18s', size: 26 },
    { id: 3, top: '3.2vh', delay: '-13s', duration: '16.5s', size: 30 },
  ];

  return (
    <>
      <HalloweenEmbersCanvas />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
        style={{
          background:
            'linear-gradient(0deg, rgba(108,42,148,0.26) 0%, rgba(230,110,36,0.08) 55%, transparent 100%)',
        }}
      />
      <svg
        width="210"
        height="190"
        viewBox="0 0 210 190"
        fill="none"
        className="pointer-events-none absolute right-0 top-[74px] hidden opacity-75 sm:block"
      >
        <defs>
          <radialGradient id="amasHalloweenMoon" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFD89B" stopOpacity="0.82" />
            <stop offset="55%" stopColor="#E66E24" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#E66E24" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="145" cy="64" r="62" fill="url(#amasHalloweenMoon)" />
        <circle cx="145" cy="64" r="30" fill="#FFE4B5" fillOpacity="0.22" />
        <path d="M210 10 C172 34, 148 56, 118 76" stroke="#180D24" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M168 38 C154 24, 142 18, 128 16" stroke="#180D24" strokeWidth="2" strokeLinecap="round" />
        <path d="M148 56 C158 72, 162 84, 158 98" stroke="#180D24" strokeWidth="1.8" strokeLinecap="round" />
      </svg>

      <svg
        width="235"
        height="235"
        viewBox="0 0 260 260"
        fill="none"
        className="pointer-events-none absolute left-0 top-[74px]"
        stroke="rgba(246, 238, 228, 0.42)"
        strokeWidth="1.1"
      >
        <line x1="0" y1="0" x2="260" y2="0" />
        <line x1="0" y1="0" x2="245" y2="66" />
        <line x1="0" y1="0" x2="210" y2="132" />
        <line x1="0" y1="0" x2="162" y2="188" />
        <line x1="0" y1="0" x2="100" y2="232" />
        <line x1="0" y1="0" x2="40" y2="256" />
        <path d="M40 0 Q30 26 0 40" />
        <path d="M84 0 Q66 52 0 84" />
        <path d="M132 0 Q106 82 0 132" />
        <path d="M184 0 Q148 114 0 184" />
        <path d="M238 0 Q192 148 0 238" />
      </svg>

      <svg
        width="155"
        height="155"
        viewBox="0 0 260 260"
        fill="none"
        className="pointer-events-none absolute bottom-0 right-0 -scale-x-100 -scale-y-100"
        stroke="rgba(246, 238, 228, 0.34)"
        strokeWidth="1.1"
      >
        <line x1="0" y1="0" x2="260" y2="0" />
        <line x1="0" y1="0" x2="210" y2="132" />
        <line x1="0" y1="0" x2="132" y2="210" />
        <line x1="0" y1="0" x2="0" y2="260" />
        <path d="M60 0 Q48 40 0 60" />
        <path d="M132 0 Q106 82 0 132" />
        <path d="M208 0 Q168 128 0 208" />
      </svg>

      {(['left', 'right'] as const).map((side) => (
        <div
          key={side}
          className={`seasonal-spider-drop pointer-events-none absolute top-[74px] hidden flex-col items-center sm:flex ${
            side === 'right' ? 'right-4' : 'left-4'
          }`}
          style={{ animationDelay: side === 'left' ? '-3.6s' : '0s' }}
        >
          <div className="h-24 w-[1px] bg-gradient-to-b from-[#F6EEE4]/55 to-[#E66E24]/85" />
          <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
            <ellipse cx="20" cy="15" rx="6" ry="7.5" fill="#170D1A" stroke="#FFA75E" strokeWidth="1.4" />
            <circle cx="20" cy="25" r="3.6" fill="#170D1A" stroke="#FFA75E" strokeWidth="1.3" />
            <circle cx="18.6" cy="26" r="0.9" fill="#FFA75E" />
            <circle cx="21.4" cy="26" r="0.9" fill="#FFA75E" />
            <path
              d="M14 14 L4 7 M14 17 L2 16 M14 20 L4 26 M16 23 L9 33 M26 14 L36 7 M26 17 L38 16 M26 20 L36 26 M24 23 L31 33"
              stroke="#F6EEE4"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </svg>
        </div>
      ))}

      {highBats.map((b) => (
        <span
          key={b.id}
          className="seasonal-bat-swoop"
          style={{ top: b.top, animationDelay: b.delay, animationDuration: b.duration }}
        >
          <svg width={b.size * 1.5} height={b.size * 0.85} viewBox="0 0 44 24" fill="#180D1F" stroke="#E66E24" strokeWidth="0.9">
            <path d="M22 13c-2 0-3.5-1.3-4.3-3C14.7 5 9 2.8 1.5 7c4.8 2.2 6.2 5.6 4.8 10.2 3.4-2.4 6.7-2 9.5.9 1.6-2.8 3.8-3.4 6.2-1.3 2.4-2.1 4.6-1.5 6.2 1.3 2.8-2.9 6.1-3.3 9.5-.9-1.4-4.6 0-8 4.8-10.2-7.5-4.2-13.2-2-16.2 3-.8 1.7-2.3 3-4.3 3z" />
          </svg>
        </span>
      ))}
    </>
  );
}

function ValentineScene() {
  const edgeHearts = [
    { id: 1, left: '2.5%', size: 19, delay: '-1.2s', duration: '12s', fill: true },
    { id: 2, left: '7.5%', size: 14, delay: '-5.8s', duration: '15s', fill: false },
    { id: 3, left: '4.8%', size: 16, delay: '-9.1s', duration: '13.5s', fill: true },
    { id: 4, left: '95.8%', size: 19, delay: '-2.6s', duration: '12.5s', fill: true },
    { id: 5, left: '91.4%', size: 15, delay: '-6.9s', duration: '14.5s', fill: false },
    { id: 6, left: '93.8%', size: 17, delay: '-10.4s', duration: '13.2s', fill: true },
  ];

  return (
    <>
      {(['left', 'right'] as const).map((side) => (
        <div
          key={side}
          className={`pointer-events-none absolute top-[74px] hidden flex-col items-center lg:flex ${
            side === 'left' ? 'left-5' : 'right-5'
          }`}
        >
          <span className="h-24 w-[1px] bg-gradient-to-b from-[#F4B4C7]/75 to-[#E56C91]/35" />
          <span className="h-2 w-2 rounded-full bg-[#FBC7D6]" />
          <span className="h-14 w-[1px] bg-[#F4B4C7]/45" />
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="#E56C91"
            className="seasonal-sway opacity-85"
          >
            <path d="M12 20.6s-7.8-4.9-9.6-9.5C1.2 8 3.2 4.5 6.8 4.5c2.1 0 3.9 1.2 5.2 3.1 1.3-1.9 3.1-3.1 5.2-3.1 3.6 0 5.6 3.5 4.4 6.6-1.8 4.6-9.6 9.5-9.6 9.5z" />
          </svg>
          <span className="h-28 w-[1px] bg-gradient-to-b from-[#F4B4C7]/35 to-transparent" />
        </div>
      ))}

      <svg
        width="160"
        height="160"
        viewBox="0 0 160 160"
        fill="none"
        className="pointer-events-none absolute right-2 top-[78px] hidden opacity-75 sm:block"
      >
        <path d="M156 4 C112 8, 96 36, 94 74" stroke="#F4B4C7" strokeWidth="1.1" strokeOpacity="0.65" />
        <path d="M156 26 C126 30, 114 48, 114 82" stroke="#E56C91" strokeWidth="0.9" strokeOpacity="0.55" />
        <circle cx="132" cy="24" r="7" stroke="#FBC7D6" strokeWidth="1.2" />
        <circle cx="132" cy="24" r="3" fill="#E56C91" />
        <path d="M112 46 Q104 40 96 48 Q104 56 112 46 Z" fill="#F4B4C7" fillOpacity="0.45" />
      </svg>

      <svg
        width="160"
        height="160"
        viewBox="0 0 160 160"
        fill="none"
        className="pointer-events-none absolute bottom-2 left-2 hidden -scale-x-100 -scale-y-100 opacity-75 sm:block"
      >
        <path d="M156 4 C112 8, 96 36, 94 74" stroke="#F4B4C7" strokeWidth="1.1" strokeOpacity="0.65" />
        <circle cx="132" cy="24" r="7" stroke="#FBC7D6" strokeWidth="1.2" />
        <circle cx="132" cy="24" r="3" fill="#E56C91" />
      </svg>

      <div
        className="seasonal-candle-breathe pointer-events-none absolute -bottom-10 -left-10 h-52 w-52 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(229,108,145,0.34), transparent 70%)' }}
      />
      <div
        className="seasonal-candle-breathe pointer-events-none absolute -bottom-10 -right-10 h-52 w-52 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(244,180,199,0.28), transparent 70%)',
          animationDelay: '-2.1s',
        }}
      />

      <div className="seasonal-edge-mask absolute inset-0">
        {edgeHearts.map((h) => (
          <span
            key={h.id}
            className="seasonal-particle-rise"
            style={{ left: h.left, animationDelay: h.delay, animationDuration: h.duration }}
          >
            <svg
              width={h.size}
              height={h.size}
              viewBox="0 0 24 24"
              fill={h.fill ? '#E56C91' : 'none'}
              stroke="#FBC7D6"
              strokeWidth="1.5"
            >
              <path d="M12 20.6s-7.8-4.9-9.6-9.5C1.2 8 3.2 4.5 6.8 4.5c2.1 0 3.9 1.2 5.2 3.1 1.3-1.9 3.1-3.1 5.2-3.1 3.6 0 5.6 3.5 4.4 6.6-1.8 4.6-9.6 9.5-9.6 9.5z" />
            </svg>
          </span>
        ))}
      </div>
    </>
  );
}

function NewYearFireworksCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    interface Spark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
      color: string;
      size: number;
    }
    const sparks: Spark[] = [];
    let lastBurst = 0;
    let side = 0;

    const spawnBurst = () => {
      const isLeft = side % 2 === 0;
      side += 1;
      const cx = isLeft ? w * (0.06 + Math.random() * 0.08) : w * (0.86 + Math.random() * 0.08);
      const cy = h * (0.14 + Math.random() * 0.2);
      const palette = ['#F7DC94', '#FFFFFF', '#ECC669'];
      const color = palette[side % palette.length];
      for (let i = 0; i < 36; i++) {
        const angle = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.12;
        const speed = 1.2 + Math.random() * 2.9;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 54 + Math.random() * 26,
          color,
          size: 1.5 + Math.random() * 1.7,
        });
      }
    };

    const tick = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      if (now - lastBurst > 1950) {
        lastBurst = now;
        spawnBurst();
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.038;
        s.vx *= 0.985;
        s.life += 1;
        const t = 1 - s.life / s.maxLife;
        if (t <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = t * 0.92;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * t, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reduceMotion]);

  if (reduceMotion) return null;
  return <canvas ref={ref} className="seasonal-edge-mask pointer-events-none absolute inset-0 h-full w-full" />;
}

function NewYearScene() {
  const bubbles = [
    { id: 1, left: '2.4%', size: 7, delay: '-0.8s', duration: '6.5s' },
    { id: 2, left: '5.4%', size: 5, delay: '-3.1s', duration: '8.2s' },
    { id: 3, left: '8.2%', size: 9, delay: '-5.4s', duration: '7.4s' },
    { id: 4, left: '3.8%', size: 4, delay: '-2.2s', duration: '6.8s' },
    { id: 5, left: '96.6%', size: 7, delay: '-1.5s', duration: '6.9s' },
    { id: 6, left: '93.8%', size: 5, delay: '-4.2s', duration: '8.4s' },
    { id: 7, left: '91.0%', size: 9, delay: '-6.0s', duration: '7.1s' },
    { id: 8, left: '95.1%', size: 4, delay: '-2.9s', duration: '6.4s' },
  ];

  const confetti = [
    { id: 1, left: '1.8%', w: 6, h: 14, delay: '-1.4s', duration: '11.5s', color: '#ECC669' },
    { id: 2, left: '6.5%', w: 5, h: 11, delay: '-5.2s', duration: '13.8s', color: '#FFF4D4' },
    { id: 3, left: '9.2%', w: 7, h: 15, delay: '-8.4s', duration: '12.4s', color: '#D4A86A' },
    { id: 4, left: '97.2%', w: 6, h: 14, delay: '-2.6s', duration: '11.9s', color: '#ECC669' },
    { id: 5, left: '92.6%', w: 5, h: 11, delay: '-6.8s', duration: '14.2s', color: '#FFF4D4' },
    { id: 6, left: '89.8%', w: 7, h: 15, delay: '-9.6s', duration: '12.8s', color: '#D4A86A' },
  ];

  return (
    <>
      <NewYearFireworksCanvas />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
        style={{
          background: 'linear-gradient(0deg, rgba(236,198,105,0.14) 0%, transparent 100%)',
        }}
      />

      {(['left', 'right'] as const).map((side) => (
        <svg
          key={side}
          width="66"
          height="92"
          viewBox="0 0 66 92"
          fill="none"
          className={`pointer-events-none absolute bottom-4 hidden opacity-75 lg:block ${
            side === 'left' ? 'left-5' : 'right-5 -scale-x-100'
          }`}
        >
          <g transform="rotate(11 26 78)">
            <path d="M16 14 H30 L27 46 C26.6 51 20 51 19 46 Z" stroke="#ECC669" strokeWidth="1.25" fill="rgba(236,198,105,0.14)" />
            <line x1="23" y1="50" x2="23" y2="78" stroke="#ECC669" strokeWidth="1.2" />
            <line x1="15" y1="78" x2="31" y2="78" stroke="#ECC669" strokeWidth="1.3" strokeLinecap="round" />
          </g>
          <g transform="rotate(-11 42 78)">
            <path d="M36 14 H50 L47 46 C46.6 51 40 51 39 46 Z" stroke="#FFF1C2" strokeWidth="1.25" fill="rgba(255,241,194,0.12)" />
            <line x1="43" y1="50" x2="43" y2="78" stroke="#FFF1C2" strokeWidth="1.2" />
            <line x1="35" y1="78" x2="51" y2="78" stroke="#FFF1C2" strokeWidth="1.3" strokeLinecap="round" />
          </g>
          <path d="M33 2 L34.6 7 L39.5 8.5 L34.6 10 L33 15 L31.4 10 L26.5 8.5 L31.4 7 Z" fill="#F7DC94" />
        </svg>
      ))}

      <div className="seasonal-edge-mask absolute inset-0">
        {bubbles.map((b) => (
          <span
            key={b.id}
            className="seasonal-champagne-bubble rounded-full border border-[#F7DC94]/80 bg-[#FFF5D6]/25"
            style={{
              left: b.left,
              width: b.size,
              height: b.size,
              animationDelay: b.delay,
              animationDuration: b.duration,
            }}
          />
        ))}
        {confetti.map((c) => (
          <span
            key={`c-${c.id}`}
            className="seasonal-particle-fall block"
            style={{
              left: c.left,
              width: c.w,
              height: c.h,
              backgroundColor: c.color,
              animationDelay: c.delay,
              animationDuration: c.duration,
              opacity: 0.78,
            }}
          />
        ))}
      </div>
    </>
  );
}

function MothersDayScene() {
  const petals = [
    { id: 1, left: '2.6%', size: 18, delay: '-1s', duration: '12.5s', color: '#F2B4C8' },
    { id: 2, left: '6.8%', size: 15, delay: '-4.6s', duration: '14.2s', color: '#E6C373' },
    { id: 3, left: '4.4%', size: 20, delay: '-8.2s', duration: '13.4s', color: '#EE8CAE' },
    { id: 4, left: '95.8%', size: 18, delay: '-2.3s', duration: '12.8s', color: '#F2B4C8' },
    { id: 5, left: '91.6%', size: 16, delay: '-6.1s', duration: '14.6s', color: '#E6C373' },
    { id: 6, left: '93.9%', size: 20, delay: '-9.7s', duration: '13.1s', color: '#EE8CAE' },
  ];

  return (
    <>
      {(['left', 'right'] as const).map((side) => (
        <svg
          key={side}
          width="95"
          height="420"
          viewBox="0 0 95 420"
          fill="none"
          className={`pointer-events-none absolute bottom-0 hidden opacity-78 lg:block ${
            side === 'left' ? 'left-0' : 'right-0 -scale-x-100'
          }`}
        >
          <path
            d="M18 420 C24 340, 42 290, 26 210 C14 150, 34 90, 20 18"
            stroke="#D9A7B8"
            strokeWidth="1.3"
            strokeOpacity="0.65"
          />
          <ellipse cx="36" cy="355" rx="12" ry="5.5" transform="rotate(-28 36 355)" fill="#7A9E84" fillOpacity="0.48" />
          <ellipse cx="14" cy="295" rx="11" ry="5" transform="rotate(24 14 295)" fill="#7A9E84" fillOpacity="0.45" />
          <ellipse cx="42" cy="240" rx="13" ry="5.5" transform="rotate(-22 42 240)" fill="#7A9E84" fillOpacity="0.48" />
          <ellipse cx="18" cy="165" rx="11" ry="5" transform="rotate(28 18 165)" fill="#7A9E84" fillOpacity="0.45" />
          <ellipse cx="36" cy="96" rx="10" ry="4.5" transform="rotate(-24 36 96)" fill="#7A9E84" fillOpacity="0.45" />
          <g transform="translate(26,210)">
            <circle cx="0" cy="0" r="4.5" fill="#E6C373" />
            <circle cx="0" cy="-9" r="5.5" fill="#F2B4C8" fillOpacity="0.72" />
            <circle cx="8" cy="-3" r="5.5" fill="#F2B4C8" fillOpacity="0.72" />
            <circle cx="5" cy="7" r="5.5" fill="#EE8CAE" fillOpacity="0.68" />
            <circle cx="-5" cy="7" r="5.5" fill="#EE8CAE" fillOpacity="0.68" />
            <circle cx="-8" cy="-3" r="5.5" fill="#F2B4C8" fillOpacity="0.72" />
          </g>
          <g transform="translate(22,52) scale(0.75)">
            <circle cx="0" cy="0" r="4.5" fill="#E6C373" />
            <circle cx="0" cy="-9" r="5.5" fill="#F7CFE0" fillOpacity="0.7" />
            <circle cx="8" cy="-3" r="5.5" fill="#F7CFE0" fillOpacity="0.7" />
            <circle cx="5" cy="7" r="5.5" fill="#F2B4C8" fillOpacity="0.65" />
            <circle cx="-5" cy="7" r="5.5" fill="#F2B4C8" fillOpacity="0.65" />
            <circle cx="-8" cy="-3" r="5.5" fill="#F7CFE0" fillOpacity="0.7" />
          </g>
        </svg>
      ))}

      <div className="seasonal-edge-mask absolute inset-0">
        {petals.map((p) => (
          <span
            key={p.id}
            className="seasonal-petal-flutter"
            style={{ left: p.left, animationDelay: p.delay, animationDuration: p.duration }}
          >
            <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none">
              <path
                d="M12 3 C17 7, 19 14, 12 21 C5 14, 7 7, 12 3 Z"
                fill={p.color}
                fillOpacity="0.78"
              />
            </svg>
          </span>
        ))}
      </div>
    </>
  );
}

function EventNightScene() {
  const bulbs = Array.from({ length: 13 }, (_, i) => i);
  const notes = [
    { id: 1, left: '2.8%', size: 20, delay: '-1.5s', duration: '11s', color: '#F7DC94' },
    { id: 2, left: '6.8%', size: 17, delay: '-5.6s', duration: '13.5s', color: '#2FA894' },
    { id: 3, left: '95.8%', size: 20, delay: '-3.1s', duration: '11.8s', color: '#F7DC94' },
    { id: 4, left: '91.6%', size: 17, delay: '-7.4s', duration: '14s', color: '#2FA894' },
  ];
  const eqBars = [0.6, 0.95, 0.45, 0.85, 0.55, 0.75];

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-[74px]">
        <svg viewBox="0 0 1440 44" preserveAspectRatio="none" className="h-9 w-full">
          <path
            d="M0,4 Q360,36 720,8 Q1080,36 1440,4"
            fill="none"
            stroke="rgba(240,178,84,0.45)"
            strokeWidth="1.4"
          />
        </svg>
        <div className="absolute inset-x-6 top-1 flex justify-between sm:inset-x-12">
          {bulbs.map((b) => (
            <div
              key={b}
              className="flex flex-col items-center"
              style={{ marginTop: `${Math.abs(Math.sin((b / 12) * Math.PI * 2)) * 13}px` }}
            >
              <span className="h-2.5 w-[1.5px] bg-[#D4A86A]/65" />
              <span
                className="h-2.5 w-2.5 rounded-full animate-pulse"
                style={{
                  backgroundColor: '#FFE8B0',
                  boxShadow: '0 0 14px 4px rgba(240,178,84,0.8)',
                  animationDelay: `${(b % 4) * 0.35}s`,
                  animationDuration: '2.4s',
                }}
              />
            </div>
          ))}
        </div>
      </div>

      <div
        className="spotlight-a absolute left-0 top-[74px] hidden h-[68vh] w-44 opacity-25 lg:block"
        style={{
          background:
            'linear-gradient(180deg, rgba(240,178,84,0.42) 0%, rgba(240,178,84,0.04) 68%, transparent 100%)',
          clipPath: 'polygon(0% 0%, 34% 0%, 100% 100%, 0% 100%)',
        }}
      />
      <div
        className="spotlight-b absolute right-0 top-[74px] hidden h-[68vh] w-44 opacity-22 lg:block"
        style={{
          background:
            'linear-gradient(180deg, rgba(47,168,148,0.42) 0%, rgba(47,168,148,0.04) 68%, transparent 100%)',
          clipPath: 'polygon(66% 0%, 100% 0%, 100% 100%, 0% 100%)',
        }}
      />

      {(['left', 'right'] as const).map((side) => (
        <div
          key={side}
          className={`pointer-events-none absolute bottom-5 hidden items-end gap-1 opacity-70 lg:flex ${
            side === 'left' ? 'left-5' : 'right-5'
          }`}
        >
          {eqBars.map((h, i) => (
            <span
              key={i}
              className="seasonal-eq-bar block w-[3px] rounded-full"
              style={{
                height: `${Math.round(h * 34)}px`,
                background: i % 2 === 0 ? '#F0B254' : '#2FA894',
                animationDelay: `${i * 0.22 + (side === 'right' ? 0.4 : 0)}s`,
              }}
            />
          ))}
        </div>
      ))}

      <div className="seasonal-edge-mask absolute inset-0">
        {notes.map((n) => (
          <span
            key={n.id}
            className="seasonal-particle-rise"
            style={{ left: n.left, animationDelay: n.delay, animationDuration: n.duration }}
          >
            <svg width={n.size} height={n.size} viewBox="0 0 24 24" fill="none" stroke={n.color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" fill={`${n.color}55`} />
              <circle cx="18" cy="16" r="3" fill={`${n.color}55`} />
            </svg>
          </span>
        ))}
      </div>
    </>
  );
}

function CustomScene({ accent }: { accent: string }) {
  return (
    <>
      <div
        className="seasonal-candle-breathe pointer-events-none absolute inset-y-0 left-0 w-24"
        style={{ background: `linear-gradient(90deg, ${accent}2E, transparent)` }}
      />
      <div
        className="seasonal-candle-breathe pointer-events-none absolute inset-y-0 right-0 w-24"
        style={{
          background: `linear-gradient(270deg, ${accent}2E, transparent)`,
          animationDelay: '-2s',
        }}
      />
      <div className="pointer-events-none fixed left-4 top-[84px] hidden h-8 w-8 border-l-2 border-t-2 lg:block" style={{ borderColor: accent }} />
      <div className="pointer-events-none fixed right-4 top-[84px] hidden h-8 w-8 border-r-2 border-t-2 lg:block" style={{ borderColor: accent }} />
      <div className="pointer-events-none fixed bottom-4 left-4 hidden h-8 w-8 border-b-2 border-l-2 lg:block" style={{ borderColor: accent }} />
      <div className="pointer-events-none fixed bottom-4 right-4 hidden h-8 w-8 border-b-2 border-r-2 lg:block" style={{ borderColor: accent }} />

      {(['left', 'right'] as const).map((side) => (
        <svg
          key={side}
          width="74"
          height="320"
          viewBox="0 0 74 320"
          fill="none"
          className={`pointer-events-none absolute top-1/2 hidden -translate-y-1/2 opacity-65 lg:block ${
            side === 'left' ? 'left-3' : 'right-3 -scale-x-100'
          }`}
        >
          <polyline points="20,20 48,96 22,174 52,246 28,304" stroke={accent} strokeWidth="0.9" strokeOpacity="0.5" />
          <circle cx="20" cy="20" r="3" fill={accent} />
          <circle cx="48" cy="96" r="2.2" fill={accent} />
          <path d="M22 166 L24.5 171.5 L30 174 L24.5 176.5 L22 182 L19.5 176.5 L14 174 L19.5 171.5 Z" fill={accent} />
          <circle cx="52" cy="246" r="2.2" fill={accent} />
          <circle cx="28" cy="304" r="3" fill={accent} />
        </svg>
      ))}
    </>
  );
}

function NewYearCountdownBadge({ locale }: { locale: 'es' | 'en' }) {
  const [label, setLabel] = useState('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const target = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
      const diff = Math.max(0, target.getTime() - now.getTime());
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);
      const s = Math.floor((diff / 1000) % 60);
      setLabel(
        locale === 'es'
          ? `Faltan ${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`
          : `${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s to NYE`
      );
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [locale]);

  if (!label) return null;
  return (
    <span className="ml-2 inline-block border border-[#ECC669]/55 bg-[#06070C]/75 px-2.5 py-0.5 text-[10.5px] font-bold text-[#F7DC94] tabular-nums-strict">
      {label}
    </span>
  );
}

export function SeasonalBanner() {
  const { settings, locale } = useStore();
  const theme = settings.decorationTheme;

  const show = settings.bannerEnabled || theme !== 'none';
  if (!show) return null;

  const cfg = theme !== 'none' ? BANNER_CONFIG[theme] : BANNER_CONFIG.custom;
  const customText = settings.bannerText?.[locale]?.trim();
  const displayText =
    customText && (settings.bannerEnabled || theme === 'custom')
      ? customText
      : locale === 'es'
      ? cfg.labelEs
      : cfg.labelEn;

  const accent = theme === 'custom' ? settings.customAccentHex : '#F5D58B';

  const Icon =
    theme === 'christmas'
      ? Snowflake
      : theme === 'halloween'
      ? Flame
      : theme === 'valentine'
      ? Heart
      : theme === 'newyear'
      ? PartyPopper
      : theme === 'mothersday'
      ? Flower2
      : theme === 'event_night'
      ? Music
      : Calendar;

  return (
    <div
      className="relative z-50 w-full border-b px-4 py-2 text-center text-[11.5px] font-medium tracking-[0.04em] text-[#F6F2EA]"
      style={{
        background: cfg.bannerBg,
        borderColor: theme === 'custom' ? `${accent}77` : cfg.border,
      }}
      role="status"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2">
        <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} strokeWidth={1.8} aria-hidden="true" />
        <span className="truncate">{displayText}</span>
        {theme === 'newyear' && <NewYearCountdownBadge locale={locale} />}
      </div>
    </div>
  );
}

export function SeasonalAmbientOverlay() {
  const { settings } = useStore();
  const theme = settings.decorationTheme;

  const activeTheme = useMemo(() => (theme !== 'none' ? theme : null), [theme]);
  if (!activeTheme) return null;

  const customColor = settings.customAccentHex || '#D4A86A';

  return (
    <div
      className="seasonal-overlay pointer-events-none fixed inset-0 z-30 overflow-hidden"
      aria-hidden="true"
    >
      {activeTheme === 'christmas' && <ChristmasScene />}
      {activeTheme === 'halloween' && <HalloweenScene />}
      {activeTheme === 'valentine' && <ValentineScene />}
      {activeTheme === 'newyear' && <NewYearScene />}
      {activeTheme === 'mothersday' && <MothersDayScene />}
      {activeTheme === 'event_night' && <EventNightScene />}
      {activeTheme === 'custom' && <CustomScene accent={customColor} />}
    </div>
  );
}
