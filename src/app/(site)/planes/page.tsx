import type { Metadata } from 'next';
import { SubpageHero } from '@/components/SubpageHero';
import { PlansCatalogSection } from '@/components/PlansCatalogSection';

export const metadata: Metadata = {
  title: 'Planes & Retiro',
  description:
    'Retiro CONEXIÓN · RENUEVA de 5 días y 4 noches en Hotel Amas, y espacio reservado para próximos planes cortos gestionables desde el panel administrativo.',
};

export default function PlanesPage() {
  return (
    <>
      <SubpageHero
        image="/images/amas/herbal-jacuzzi-ritual.webp"
        crumbEs="Planes & Retiro"
        crumbEn="Plans & Retreat"
        titleEs="Programas de bienestar en Hotel Amas."
        titleEn="Wellness programs at Hotel Amas."
        subtitleEs="Nuestro retiro insignia de 5 días y 4 noches junto al espacio preparado para nuevos planes cortos próximos a publicarse."
        subtitleEn="Our flagship 5-day / 4-night retreat alongside space ready for upcoming shorter wellness programs."
      />
      <PlansCatalogSection />
    </>
  );
}
