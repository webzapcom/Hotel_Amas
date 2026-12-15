import type { Locale } from '@/types/amas';

export const COPY = {
  es: {
    nav: {
      retreat: 'Experiencia 5D',
      plans: 'Planes',
      activities: 'Servicios Adicionales',
      green: 'Zonas Verdes',
      events: 'Eventos',
      contact: 'Contacto',
      bookNow: 'Reservar',
    },
    booking: {
      title: 'Solicitud de Reserva · Hotel Amas',
      steps: ['1. Fecha y detalles', '2. Tus datos', '3. Confirmación'],
      visitDate: 'Fecha de ingreso / visita',
      cycleOrSlot: 'Ciclo de la experiencia o turno horario',
      adults: 'Participantes (Adultos)',
      children: 'Acompañantes menores',
      extrasTitle: 'Terapias complementarias opcionales',
      name: 'Nombre completo',
      phone: 'WhatsApp / Celular',
      email: 'Correo electrónico',
      notes: 'Condiciones de salud, alergias alimentarias o preferencias',
      policyAccept:
        'Entiendo que las terapias de hielo, calor, sueros e individuales están sujetas a turnos, capacidad operativa y valoración médica/protocolo de seguridad.',
      next: 'Continuar a tus datos',
      back: 'Volver',
      confirmBtn: 'Registrar solicitud de reserva',
      submitting: 'Registrando en el sistema...',
      subtotal: 'Tarifa estimada',
      successTitle: 'Solicitud registrada en Hotel Amas',
      successSub:
        'Tu código de reserva ya quedó guardado en nuestra recepción y listo para coordinar tu programación de turnos.',
      successCode: 'Código de reserva',
      sendWa: 'Enviar resumen por WhatsApp',
      close: 'Cerrar',
    },
    chat: {
      buttonLabel: 'Concierge',
      title: 'Hotel Amas · Consultas',
      welcome:
        'Hola. Puedo darte horarios, cupos y detalles de la Experiencia de Conexión (5 días / 4 noches) y de los 22 servicios adicionales. ¿Qué necesitas consultar?',
      placeholder: 'Escribe sobre la experiencia 5D, cupos, horarios o terapias...',
      chips: [
        '¿Qué incluye la Experiencia de Conexión?',
        'Horarios de masajes y turco',
        'Contraste grupal 15 a 30 personas',
        'Alphabiotismo y Terapia NTC',
      ],
      bookThis: 'Reservar',
      whatsappFallback: 'Escribir por WhatsApp',
    },
    footer: {
      tagline:
        'Hotel Amas: Experiencia de Conexión de 5 días y 4 noches, terapias de contraste frío-calor, medicinas integrativas, alimentación consciente y zonas verdes.',
      navTitle: 'Explorar',
      contactTitle: 'Atención y Ubicación',
      legalTitle: 'Gestión y Protocolos',
      adminAccess: 'Panel Administrador',
      rights: '© Hotel Amas · Renueva tu cuerpo, calma tu mente y reconecta contigo.',
    },
  },
  en: {
    nav: {
      retreat: '5D Experience',
      plans: 'Plans',
      activities: 'Add-on Services',
      green: 'Green Zones',
      events: 'Events',
      contact: 'Contact',
      bookNow: 'Book now',
    },
    booking: {
      title: 'Reservation Request · Hotel Amas',
      steps: ['1. Date & shift', '2. Guest details', '3. Confirmation'],
      visitDate: 'Check-in / Visit date',
      cycleOrSlot: 'Experience cycle or time slot',
      adults: 'Participants (Adults)',
      children: 'Minors',
      extrasTitle: 'Optional complementary therapies',
      name: 'Full name',
      phone: 'WhatsApp / Mobile',
      email: 'Email address',
      notes: 'Health notes, dietary needs, or scheduling preferences',
      policyAccept:
        'I understand that cold immersion, heat circuits, IV drips, and individual therapies are scheduled by capacity and subject to safety/medical screening.',
      next: 'Continue to guest details',
      back: 'Back',
      confirmBtn: 'Submit booking request',
      submitting: 'Saving reservation...',
      subtotal: 'Estimated rate',
      successTitle: 'Request registered at Hotel Amas',
      successSub:
        'Your booking code is saved with our concierge team so we can confirm your exact therapy schedule.',
      successCode: 'Booking code',
      sendWa: 'Send summary via WhatsApp',
      close: 'Close',
    },
    chat: {
      buttonLabel: 'Concierge',
      title: 'Hotel Amas · Inquiries',
      welcome:
        'Hello. Ask about schedules, capacities, or details for our 5-day Connection Experience and 22 standalone services.',
      placeholder: 'Ask about the 5-day experience, capacities, or therapies...',
      chips: [
        'What does the Connection Experience include?',
        'Weekend massage & steam hours',
        'Group ice contrast (15–30 guests)',
        'Alphabiotism & NTC Therapy',
      ],
      bookThis: 'Book',
      whatsappFallback: 'Write on WhatsApp',
    },
    footer: {
      tagline:
        'Hotel Amas: 5-day / 4-night Connection Experience, cold-heat contrast circuits, integrative therapies, conscious cuisine, and green zones.',
      navTitle: 'Explore',
      contactTitle: 'Contact & Location',
      legalTitle: 'Management & Safety',
      adminAccess: 'Admin Panel',
      rights: '© Hotel Amas · Renew your body, calm your mind, and reconnect within.',
    },
  },
} as const;

export function getCopy(locale: Locale) {
  return COPY[locale];
}
