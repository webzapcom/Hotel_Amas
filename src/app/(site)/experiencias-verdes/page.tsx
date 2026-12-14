import type { Metadata } from 'next';
import { ExperienciasVerdesView } from '@/components/ExperienciasVerdesView';

export const metadata: Metadata = {
  title: 'Experiencias Verdes',
  description:
    'Senderismo contemplativo en bosque para hasta 25 personas, fogatas nocturnas, jacuzzi herbal, acuarunas, caminatas conscientes y descanso en naturaleza.',
};

export default function ExperienciasVerdesPage() {
  return <ExperienciasVerdesView />;
}
