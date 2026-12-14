# Hotel Amas · Web Oficial (v1)

Sitio web comercial de **Hotel Amas** construido en **Next.js 15 (App Router)**, **React 19**, **Tailwind CSS v4** y **Motion**.

## Qué incluye esta primera versión

- **Portada editorial (`/`)**: presentación del Retiro 5 Días, índice interactivo de actividades, zonas verdes, cocina consciente y agenda de encuentros.
- **Retiro 5 Días (`/retiro-conexion`)**: cronograma completo *CONEXIÓN · RENUEVA* (Día 1 al Día 5), 3 ciclos semanales (`Lun–Vie`, `Mar–Sáb`, `Jue–Lun`), vista día a día y vista panorámica de 5 días.
- **Planes (`/planes`)**: plan oficial de 5 días y espacio reservado para nuevos planes futuros (publicables desde `/admin`).
- **22 Actividades individuales (`/actividades`)**: filtros por categoría, filtro *Solo Sáb–Dom*, búsqueda instantánea y ventana modal de vista previa con cupos, horarios, turnos, protocolos y enlace de reserva.
- **Zonas Verdes (`/experiencias-verdes`), Eventos (`/eventos`) y Contacto (`/contacto`)**.
- **Reservas + Google Sheets + Concierge IA + WhatsApp**: selector bilingüe (`ES`/`EN`), moneda (`COP`/`USD`), tarifas opcionales (*Tarifa por definir* hasta cargarlas en `/admin`) y sincronización preparada para Google Sheets.
- **Panel Administrador (`/admin`)**: gestión de reservas, tarifas, creación de planes futuros, eventos, datos de contacto/WhatsApp, webhook de Google Sheets y decoraciones estacionales.

## Desarrollo local

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abre `http://localhost:3000` y el panel administrativo en `http://localhost:3000/admin`.

## Variables de entorno requeridas en Vercel

Configura estas variables en **Vercel → Project Settings → Environment Variables**:

| Variable | Requerida | Descripción |
| --- | --- | --- |
| `ADMIN_PASSWORD` | Sí | Contraseña para iniciar sesión en `/admin` (elige una clave fuerte). |
| `ADMIN_SESSION_SECRET` | Sí | Cadena hexadecimal aleatoria de 64 caracteres para firmar cookies HMAC-SHA256. |
| `NEXT_PUBLIC_SITE_URL` | Sí | URL pública del sitio (ej. `https://hotel-amas.vercel.app` o tu dominio propio). |
| `GEMINI_API_KEY` | Opcional | Activa respuestas generativas en el Concierge IA (si se omite, funciona el motor local basado en datos reales). |
| `OPENAI_API_KEY` | Opcional | Proveedor alternativo para el Concierge IA. |
| `GOOGLE_SHEETS_WEBHOOK_URL` | Opcional | Web App de Google Apps Script para registrar reservas en Google Sheets (también configurable desde `/admin`). |

## Nota sobre almacenamiento en esta v1 (Vercel)

En Vercel Serverless el sistema de archivos del despliegue es de solo lectura, por lo que esta v1 guarda los cambios del panel en `/tmp/hotel-amas-data/hotel-amas-db.json` (efímero ante reinicios/redeploys). Para producción definitiva con datos permanentes entre despliegues:
1. Conecta el webhook de **Google Sheets** para respaldar todas las reservas automáticamente.
2. En la fase 2, migra `src/lib/db.ts` a **Supabase** o **Vercel Storage (Blob/Postgres)**.
