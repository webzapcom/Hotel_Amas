import type { Metadata } from 'next';
import { SubpageHero } from '@/components/SubpageHero';
import { EventsSection } from '@/components/EventsSection';

export const metadata: Metadata = {
  title: 'Eventos & Ciclos de Retiro',
  description:
    'Agenda de ciclos de 5 días y 4 noches, fines de semana de medicina térmica, inmersiones grupales en hielo y baños de sonido en Hotel Amas.',
};

export default function EventosPage() {
  return (
    <>
      <SubpageHero
        image="/images/amas/forest-walk-firepit.webp"
        crumbEs="Eventos & Ciclos"
        crumbEn="Events & Cycles"
        titleEs="Ciclos programados, encuentros de contraste y retiros estacionales."
        titleEn="Scheduled cycles, contrast gatherings, and seasonal retreats."
        subtitleEs="Inscripciones por ciclo con control real de cupos para inmersiones en hielo, baños de sonido y retiros."
        subtitleEn="Cycle registrations with live capacity tracking for ice immersions, sound baths, and retreats."
      />
      <EventsSection />
    </>
  );
}
