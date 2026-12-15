import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ActivitiesCatalogView } from '@/components/ActivitiesCatalogView';

export const metadata: Metadata = {
  title: 'Servicios Adicionales',
  description:
    'Explora y reserva 22 servicios adicionales en Hotel Amas organizados por categoría: aguas y contraste, terapias y equipos, masajes de fin de semana, movimiento y naturaleza.',
};

export default function ActividadesPage() {
  return (
    <Suspense fallback={null}>
      <ActivitiesCatalogView />
    </Suspense>
  );
}
