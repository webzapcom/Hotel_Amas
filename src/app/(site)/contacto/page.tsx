import type { Metadata } from 'next';
import { ContactoView } from '@/components/ContactoView';

export const metadata: Metadata = {
  title: 'Contacto & Reservas',
  description:
    'Información de llegada, horarios, canal directo por WhatsApp y reserva en Hotel Amas.',
};

export default function ContactoPage() {
  return <ContactoView />;
}
