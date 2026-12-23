'use client';

import React from 'react';
import { AlertCircle, Camera, CircleAlert } from 'lucide-react';

/**
 * Interruptor maestro para la fase de revisión con el cliente.
 * Cuando Hotel Amas entregue todas las fotos reales, tarifas y textos,
 * cambia este valor a `false` para ocultar todos los avisos en rojo de una vez.
 */
export const SHOW_CLIENT_PENDING_MARKERS = true;

/** Cintillo superior informativo de fase de revisión (solo visible si el interruptor está activo) */
export function ClientReviewBanner() {
  if (!SHOW_CLIENT_PENDING_MARKERS) return null;

  return (
    <div
      role="note"
      className="relative z-50 border-b border-[#FCA5A5]/30 bg-[#991B1B] px-3 py-1.5 text-center text-[11px] font-medium leading-tight text-white sm:px-4 sm:py-2 sm:text-xs"
    >
      <span className="inline-flex items-center justify-center gap-1.5">
        <CircleAlert className="h-3.5 w-3.5 shrink-0 text-[#FECACA]" strokeWidth={2} />
        <span>
          <strong className="font-bold">REVISIÓN CLIENTE:</strong>{' '}
          <span className="sm:hidden">Lo marcado en rojo indica fotos y datos pendientes.</span>
          <span className="hidden sm:inline">
            Todo lo resaltado en <strong className="underline">rojo</strong> indica fotos reales,
            tarifas o información que falta recibir de Hotel Amas para el lanzamiento oficial.
          </span>
        </span>
      </span>
    </div>
  );
}

/** Etiqueta visible sobre fotografías provisionales indicando qué foto real debe enviar el cliente */
export function PendingPhotoTag({
  label,
  position = 'top-left',
  className = '',
}: {
  label: string;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'inline';
  className?: string;
}) {
  if (!SHOW_CLIENT_PENDING_MARKERS) return null;

  const posClass =
    position === 'inline'
      ? 'inline-flex'
      : position === 'top-right'
      ? 'absolute right-3 top-3 z-20 inline-flex'
      : position === 'bottom-left'
      ? 'absolute bottom-3 left-3 z-20 inline-flex'
      : 'absolute left-3 top-3 z-20 inline-flex';

  return (
    <span
      className={`${posClass} max-w-[calc(100%-24px)] items-center gap-1.5 border border-[#FCA5A5]/70 bg-[#B91C1C]/95 px-2.5 py-1 text-[10.5px] font-bold leading-tight tracking-[0.02em] text-white shadow-md backdrop-blur-sm ${className}`}
    >
      <Camera className="h-3 w-3 shrink-0" strokeWidth={2.2} />
      <span>{label}</span>
    </span>
  );
}

/** Etiqueta roja inline para tarifas o datos faltantes (desaparece sola cuando ya hay valor real) */
export function PendingInlineText({
  text,
  tone = 'light',
  className = '',
}: {
  text: string;
  tone?: 'light' | 'dark';
  className?: string;
}) {
  if (!SHOW_CLIENT_PENDING_MARKERS) return null;

  const style =
    tone === 'dark'
      ? 'border-[#F87171]/75 bg-[#450A0A]/90 text-[#FECACA]'
      : 'border-[#DC2626] bg-[#FEF2F2] text-[#B91C1C]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[11px] font-bold leading-snug ${style} ${className}`}
    >
      <AlertCircle className="h-3 w-3 shrink-0" strokeWidth={2.2} />
      <span>{text}</span>
    </span>
  );
}

/** Caja editorial llamativa para secciones o bloques de información pendientes del cliente */
export function PendingSectionNotice({
  title,
  items,
  tone = 'light',
  className = '',
}: {
  title: string;
  items: string[];
  tone?: 'light' | 'dark';
  className?: string;
}) {
  if (!SHOW_CLIENT_PENDING_MARKERS) return null;

  const wrapper =
    tone === 'dark'
      ? 'border-2 border-dashed border-[#EF4444] bg-[#2D0808]/85 text-[#FEE2E2]'
      : 'border-2 border-dashed border-[#DC2626] bg-[#FEF2F2] text-[#7F1D1D]';

  const heading = tone === 'dark' ? 'text-[#FCA5A5]' : 'text-[#B91C1C]';

  return (
    <div className={`p-5 sm:p-6 ${wrapper} ${className}`}>
      <p className={`flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.08em] ${heading}`}>
        <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={2.2} />
        <span>{title}</span>
      </p>
      <ul className="mt-3 space-y-1.5 text-xs font-medium leading-relaxed sm:text-[13px]">
        {items.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#DC2626]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
