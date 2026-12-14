import type { Locale } from '@/types/amas';

export const COPY = {
  es: {
    nav: {
      retreat: 'Retiro 5D',
      plans: 'Planes',
      activities: 'Actividades',
      green: 'Zonas Verdes',
      events: 'Eventos',
      contact: 'Contacto',
      bookNow: 'Reservar',
    },
    booking: {
      title: 'Solicitud de Reserva · Hotel Amas',
      steps: ['1. Fecha y detalles', '2. Tus datos', '3. Confirmación'],
      visitDate: 'Fecha de ingreso / visita',
      cycleOrSlot: 'Ciclo de retiro o turno horario',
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
        'Hola. Puedo darte horarios, cupos y detalles del Retiro CONEXIÓN · RENUEVA (5 días / 4 noches) y de las 22 actividades individuales. ¿Qué necesitas consultar?',
      placeholder: 'Escribe sobre el retiro, cupos, horarios o terapias...',
      chips: [
        '¿Qué incluye el Retiro de 5 días?',
        'Horarios de masajes y turco',
        'Contraste grupal 15 a 30 personas',
        'Alphabiotismo y Terapia NTC',
      ],
      bookThis: 'Reservar',
      whatsappFallback: 'Escribir por WhatsApp',
    },
    footer: {
      tagline:
        'Santuario de bienestar integral: retiros de 5 días y 4 noches, terapias de contraste frío-calor, medicinas integrativas, alimentación consciente y naturaleza viva.',
      navTitle: 'Explorar',
      contactTitle: 'Atención y Ubicación',
      legalTitle: 'Gestión y Protocolos',
      adminAccess: 'Panel Administrador',
      rights: '© Hotel Amas · Renueva tu cuerpo, calma tu mente y reconecta contigo.',
    },
  },
  en: {
    nav: {
      retreat: '5D Retreat',
      plans: 'Plans',
      activities: 'Activities',
      green: 'Green Zones',
      events: 'Events',
      contact: 'Contact',
      bookNow: 'Book now',
    },
    booking: {
      title: 'Reservation Request · Hotel Amas',
      steps: ['1. Date & shift', '2. Guest details', '3. Confirmation'],
      visitDate: 'Check-in / Visit date',
      cycleOrSlot: 'Retreat cycle or time slot',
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
        'Hello. Ask about schedules, capacities, or details for the 5-day CONEXIÓN · RENUEVA retreat and our 22 standalone activities.',
      placeholder: 'Ask about the retreat, capacities, or therapies...',
      chips: [
        'What does the 5-day retreat include?',
        'Weekend massage & steam hours',
        'Group ice contrast (15–30 guests)',
        'Alphabiotism & NTC Therapy',
      ],
      bookThis: 'Book',
      whatsappFallback: 'Write on WhatsApp',
    },
    footer: {
      tagline:
        'Comprehensive wellness sanctuary: 5-day / 4-night retreats, cold-heat contrast circuits, integrative therapies, conscious cuisine, and living mountain nature.',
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
