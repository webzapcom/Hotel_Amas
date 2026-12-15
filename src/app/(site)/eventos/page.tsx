import type { Metadata } from 'next';
import { SubpageHero } from '@/components/SubpageHero';
import { EventsSection } from '@/components/EventsSection';

export const metadata: Metadata = {
  title: 'Eventos & Sesiones Grupales',
  description:
    'Agenda de ciclos de la Experiencia de Conexión (5D/4N), inmersiones grupales en hielo, baños de sonido y encuentros especiales en Hotel Amas.',
};

export default function EventosPage() {
  return (
    <>
      <SubpageHero
        image="/images/amas/forest-walk-firepit.webp"
        crumbEs="Eventos & Agenda"
        crumbEn="Events & Schedule"
        titleEs="Ciclos programados, encuentros de contraste y fechas especiales."
        titleEn="Scheduled cycles, contrast gatherings, and special dates."
        subtitleEs="Inscripciones con control real de cupos para inmersiones en hielo, baños de sonido y encuentros estacionales."
        subtitleEn="Registrations with live capacity tracking for ice immersions, sound baths, and seasonal gatherings."
      />
      <EventsSection />
    </>
  );
}
