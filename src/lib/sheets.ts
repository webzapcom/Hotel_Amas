import type { Reservation, SiteSettings } from '@/types/amas';

export async function syncReservationToGoogleSheets(
  reservation: Reservation,
  settings: SiteSettings
): Promise<{ synced: boolean; message: string }> {
  const webhookUrl = (
    settings.googleSheetsWebhookUrl ||
    process.env.GOOGLE_SHEETS_WEBHOOK_URL ||
    ''
  ).trim();

  if (!webhookUrl) {
    return {
      synced: false,
      message:
        'Webhook de Google Sheets aún no configurado (guardado localmente y exportable en CSV desde /admin).',
    };
  }

  const categoryLabel =
    reservation.itemType === 'activity'
      ? 'Actividad Individual'
      : reservation.itemType === 'event'
      ? 'Evento'
      : 'Retiro / Plan';

  try {
    const payload = {
      source: 'hotel-amas-web',
      code: reservation.code,
      createdAt: reservation.createdAt,
      category: categoryLabel,
      itemName: reservation.itemName,
      visitDate: reservation.visitDate,
      cycleOrSlot: reservation.cycleOrSlot,
      adults: reservation.adults,
      children: reservation.children,
      extras: reservation.extras.map((e) => e.name).join(', ') || 'Ninguno',
      totalCop: reservation.totalCop !== null ? reservation.totalCop : 'Por definir',
      totalUsd: reservation.totalUsd !== null ? reservation.totalUsd : 'Upon request',
      currencySelected: reservation.currencySelected,
      localeSelected: reservation.localeSelected,
      customerName: reservation.customerName,
      customerPhone: reservation.customerPhone,
      customerEmail: reservation.customerEmail,
      notes: reservation.notes,
      status: reservation.status,
    };

    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      return {
        synced: false,
        message: `Google Sheets respondió con HTTP ${res.status}.`,
      };
    }

    return {
      synced: true,
      message: 'Sincronizado automáticamente con Google Sheets.',
    };
  } catch (err) {
    return {
      synced: false,
      message: err instanceof Error ? err.message : 'Error de red enviando a Google Sheets.',
    };
  }
}

export const GOOGLE_APPS_SCRIPT_TEMPLATE = `// 1. Abre tu Google Sheet -> Extensiones -> Apps Script
// 2. Pega este código, guarda e implementa como "Aplicación web" (Acceso: Cualquier persona)
// 3. Copia la URL /exec resultante y pégala en /admin -> Contacto & Sheets

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Código",
      "Fecha Registro",
      "Categoría",
      "Experiencia / Actividad",
      "Fecha Visita",
      "Ciclo / Horario",
      "Adultos",
      "Niños",
      "Terapias Opcionales",
      "Total COP",
      "Total USD",
      "Moneda",
      "Idioma",
      "Cliente",
      "WhatsApp",
      "Correo",
      "Notas",
      "Estado"
    ]);
  }

  sheet.appendRow([
    data.code,
    data.createdAt,
    data.category,
    data.itemName,
    data.visitDate,
    data.cycleOrSlot,
    data.adults,
    data.children,
    data.extras,
    data.totalCop,
    data.totalUsd,
    data.currencySelected,
    data.localeSelected,
    data.customerName,
    data.customerPhone,
    data.customerEmail,
    data.notes,
    data.status
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}`;
