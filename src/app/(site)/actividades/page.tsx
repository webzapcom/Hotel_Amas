import type { Metadata } from 'next';
import { ActivitiesCatalogView } from '@/components/ActivitiesCatalogView';

export const metadata: Metadata = {
  title: 'Terapias & Actividades',
  description:
    'Catálogo de 22 actividades y terapias en Hotel Amas: sueros, inmersión en hielo, Alphabiotismo, Terapia NTC, Medicina Tradicional China, termales, sauna, turco y masajes.',
};

export default function ActividadesPage() {
  return <ActivitiesCatalogView />;
}
