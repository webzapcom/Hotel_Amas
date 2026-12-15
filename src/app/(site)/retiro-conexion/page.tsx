import type { Metadata } from 'next';
import { RetiroConexionView } from '@/components/RetiroConexionView';

export const metadata: Metadata = {
  title: 'Experiencia de Conexión · 5 Días / 4 Noches',
  description:
    'Cronograma completo de la Experiencia de Conexión (5 días y 4 noches) en Hotel Amas: nutrición consciente, inmersión en hielo, Alphabiotismo, Terapia NTC, Medicina Tradicional China, termales y baño de sonido.',
};

export default function RetiroConexionPage() {
  return <RetiroConexionView />;
}
