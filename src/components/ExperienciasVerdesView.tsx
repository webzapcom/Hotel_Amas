'use client';

import React from 'react';
import { Flame, Leaf } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { GREEN_EXPERIENCES } from '@/data/seed';
import { SubpageHero } from '@/components/SubpageHero';
import { LuxuryButton } from '@/components/LuxuryButton';
import {
  MotionReveal,
  MotionStagger,
  MotionStaggerItem,
  ParallaxPhoto,
} from '@/components/MotionPrimitives';
import { PendingPhotoTag } from '@/components/ClientPendingMarker';

export function ExperienciasVerdesView() {
  const { locale, openBooking } = useStore();

  return (
    <div className="bg-[#0C0C0B] text-[#F6F2EA]">
      <SubpageHero
        image="/images/amas/yoga-soundbath-pavilion.webp"
        crumbEs="Zonas Verdes & Alimentación"
        crumbEn="Green Zones & Nutrition"
        titleEs="Naturaleza viva y mesa consciente"
        titleEn="Living nature & conscious dining"
        subtitleEs="Experiencias al aire libre que complementan las terapias clínicas y térmicas: baño de bosque junto a la represa, respiración de 1h15m, sonido, fuego y cocina saludable."
        subtitleEn="Outdoor practices uniting forest bathing by the reservoir, 75-min breathwork, sound baths, fire circles, and conscious workshops."
      />

      <section className="bg-[#F6F2EA] py-20 text-[#111110] sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
          <MotionStagger stagger={0.055} className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {GREEN_EXPERIENCES.map((item) => (
              <MotionStaggerItem key={item.id}>
                <article className="card-editorial group flex h-full flex-col justify-between border border-[#111110]/14 bg-white hover:border-[#D4A86A]">
                  <div>
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#0C0C0B]">
                      <PendingPhotoTag
                        label={`FOTO PROVISIONAL · Foto real de ${item.title.es}`}
                        position="top-left"
                      />
                      <img
                        src={item.image}
                        alt={item.title[locale]}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="p-6">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#1D5E52]">
                        <Leaf className="h-3.5 w-3.5" />
                        {item.meta[locale]}
                      </span>
                      <h2 className="mt-2 font-serif-editorial text-3xl text-[#111110]">
                        {item.title[locale]}
                      </h2>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#55534D]">
                        {item.description[locale]}
                      </p>
                    </div>
                  </div>
                </article>
              </MotionStaggerItem>
            ))}
          </MotionStagger>
        </div>
      </section>

      <section className="obsidian-surface py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="relative lg:col-span-6">
              <PendingPhotoTag
                label="FOTO PROVISIONAL · Foto real de cocina consciente y kombuchas"
                position="top-left"
              />
              <ParallaxPhoto
                src="/images/amas/conscious-dining-kombucha.webp"
                alt="Alimentación consciente y cata de kombuchas Hotel Amas"
                offset={16}
                className="aspect-[4/3] w-full photo-outline-dark"
              />
            </div>
            <MotionReveal className="lg:col-span-6">
              <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#D4A86A]">
                <Flame className="h-3.5 w-3.5" />
                <span>{locale === 'es' ? 'Cocina & Ritual' : 'Culinary & Ritual'}</span>
              </p>
              <h2 className="mt-3 font-serif-editorial text-4xl text-[#F6F2EA] sm:text-5xl">
                {locale === 'es'
                  ? 'Talleres de cocina consciente y cata de kombuchas'
                  : 'Conscious cooking workshops & kombucha tasting'}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#F6F2EA]/78">
                {locale === 'es'
                  ? 'Durante la Experiencia de Conexión compartimos dos talleres prácticos de cocina saludable, degustación gastronómica, cena especial sensorial de cierre y cata de kombuchas artesanales, además de nuestro rincón de pausa con hamacas, mantas y journaling.'
                  : 'Across our Connection Experience guests enjoy two hands-on cooking classes, sensory closing dinner, craft kombucha tasting, and tranquil rest corners with hammocks and journaling.'}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <LuxuryButton
                  variant="gold"
                  size="md"
                  onClick={() => openBooking({ kind: 'plan', id: 'retiro-conexion-renueva', adults: 1 })}
                >
                  {locale === 'es' ? 'Reservar experiencia' : 'Reserve retreat'}
                </LuxuryButton>
                <LuxuryButton href="/actividades" variant="outline-light" size="md">
                  {locale === 'es' ? 'Ver actividades individuales' : 'Individual activities'}
                </LuxuryButton>
              </div>
            </MotionReveal>
          </div>
        </div>
      </section>
    </div>
  );
}
