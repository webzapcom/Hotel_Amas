'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, MessageSquare, Send, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { getCopy } from '@/data/i18n';
import { buildWhatsAppUrl } from '@/lib/format';
import type { ChatRecommendation } from '@/lib/ai-concierge';

interface UiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  recommendations?: ChatRecommendation[];
}

function WhatsAppGlyph({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .1 5.36.1 11.96c0 2.1.55 4.16 1.6 5.97L0 24l6.26-1.64a11.9 11.9 0 0 0 5.8 1.48h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.2-1.25-6.2-3.51-8.4Zm-8.46 18.35h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.22-3.71.97.99-3.62-.24-.37a9.88 9.88 0 0 1-1.52-5.25c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.87-9.9 9.87Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

function renderFormattedLines(text: string) {
  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <p key={i} className={i > 0 ? 'mt-2' : ''}>
        {parts.map((part, j) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={j} className="font-semibold text-[#F6F2EA]">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <React.Fragment key={j}>{part}</React.Fragment>
          )
        )}
      </p>
    );
  });
}

export function AiConciergeWidget() {
  const { locale, currency, settings, openBooking } = useStore();
  const t = getCopy(locale);

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<UiMessage[]>([]);

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length <= 1) {
        return [{ id: 'welcome', role: 'assistant', content: t.chat.welcome }];
      }
      return prev;
    });
  }, [t.chat.welcome]);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, loading]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;

    const userMsg: UiMessage = { id: `u-${Date.now()}`, role: 'user', content: clean };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          history: nextHistory
            .filter((m) => m.id !== 'welcome')
            .slice(-6)
            .map((m) => ({ role: m.role, content: m.content })),
          locale,
          currency,
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        recommendations?: ChatRecommendation[];
        error?: string;
      };

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content:
            data.reply ||
            data.error ||
            (locale === 'es' ? 'No pude responder en este momento. Intenta de nuevo.' : 'Unable to reply right now. Please try again.'),
          recommendations: data.recommendations || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            locale === 'es'
              ? 'No hubo conexión con el asistente. Puedes escribirnos desde la página de contacto.'
              : 'Could not reach the concierge. Please write to us on the contact page.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const hasWhatsapp = Boolean((settings.contactWhatsapp || '').replace(/[^0-9]/g, ''));
  const waUrl = buildWhatsAppUrl(
    settings.contactWhatsapp,
    locale === 'es'
      ? 'Hola Hotel Amas, quiero consultar disponibilidad para la Experiencia de Conexión (5 días) o un servicio adicional.'
      : 'Hello Hotel Amas, I would like to ask about the 5-day Connection Experience or an add-on service.'
  );

  return (
    <>
      {/* Unified Monolithic Floating Dock — Zero stars, zero neon glow, compact footprint */}
      <AnimatePresence>
        {!open && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6"
          >
            <div className="flex items-stretch overflow-hidden border border-[#D4A86A]/42 bg-[#0C0C0B]/95 shadow-[0_14px_36px_rgba(0,0,0,0.52)] backdrop-blur-md">
              {/* Concierge IA Button */}
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="btn-press group flex h-11 items-center gap-2.5 px-4 text-[#F6F2EA] hover:bg-[#191815] hover:text-[#EBD2A8] cursor-pointer"
                aria-label={t.chat.buttonLabel}
              >
                <MessageSquare
                  className="h-3.5 w-3.5 text-[#D4A86A] transition-transform duration-200 group-hover:scale-110 group-hover:text-[#EBD2A8]"
                  strokeWidth={1.7}
                />
                <span className="text-[12px] font-medium tracking-[0.02em]">
                  {t.chat.buttonLabel}
                </span>
              </button>

              {/* Hairline Divider */}
              <span className="my-2 w-px bg-[#F6F2EA]/16" aria-hidden="true" />

              {/* WhatsApp Direct Button */}
              {hasWhatsapp ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press group flex h-11 items-center gap-2 bg-[#164C42] px-4 text-[#F6F2EA] hover:bg-[#1D5E52]"
                  aria-label="WhatsApp Hotel Amas"
                  title="WhatsApp Hotel Amas"
                >
                  <WhatsAppGlyph className="h-3.5 w-3.5 text-[#EBD2A8] transition-transform duration-200 group-hover:scale-110" />
                  <span className="text-[12px] font-medium tracking-[0.02em]">WhatsApp</span>
                </a>
              ) : (
                <Link
                  href="/contacto"
                  className="btn-press group flex h-11 items-center gap-2 bg-[#164C42] px-4 text-[#F6F2EA] hover:bg-[#1D5E52]"
                  aria-label="WhatsApp Hotel Amas"
                >
                  <WhatsAppGlyph className="h-3.5 w-3.5 text-[#EBD2A8] transition-transform duration-200 group-hover:scale-110" />
                  <span className="text-[12px] font-medium tracking-[0.02em]">WhatsApp</span>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Architectural Editorial Concierge Drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-[#0C0C0B]/60 backdrop-blur-[2px] sm:hidden"
              aria-hidden="true"
            />

            <motion.section
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
              className="fixed inset-x-3 bottom-3 z-50 flex h-[min(82dvh,590px)] flex-col overflow-hidden border border-[#D4A86A]/35 bg-[#0C0C0B] text-[#F6F2EA] shadow-[0_28px_80px_rgba(0,0,0,0.72)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:h-[min(600px,82dvh)] sm:w-[404px]"
              role="dialog"
              aria-label={t.chat.title}
            >
              {/* Clean Editorial Header */}
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#F6F2EA]/12 bg-[#141413] px-5 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#D4A86A]/40 bg-[#0C0C0B]">
                    <svg width="16" height="16" viewBox="0 0 28 28" fill="none" className="text-[#D4A86A]" aria-hidden="true">
                      <path d="M14 4L24 23H4L14 4Z" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M9.5 16.5H18.5" stroke="#F6F2EA" strokeWidth="1.2" strokeOpacity="0.7" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-serif-editorial text-[20px] leading-tight text-[#F6F2EA]">
                      {t.chat.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[#F6F2EA]/60">
                      {locale === 'es'
                        ? `Experiencia 5D y 22 servicios (${currency})`
                        : `5D Experience & 22 services (${currency})`}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#F6F2EA]/16 bg-[#0C0C0B] text-[#F6F2EA]/75 transition-colors hover:border-[#D4A86A] hover:text-[#EBD2A8] active:scale-95 cursor-pointer"
                  aria-label={locale === 'es' ? 'Cerrar consulta' : 'Close concierge'}
                >
                  <X className="h-4 w-4" strokeWidth={1.6} />
                </button>
              </div>

              {/* Messages Stream */}
              <div className="overscroll-contain-strict flex-1 space-y-4 overflow-y-auto px-5 py-5 text-[13.5px]">
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[90%] px-4 py-3 leading-[1.6] ${
                        msg.role === 'user'
                          ? 'border border-[#2A7D6B]/45 bg-[#164C42] text-[#F6F2EA]'
                          : 'border border-[#F6F2EA]/12 bg-[#141413] text-[#F6F2EA]/88'
                      }`}
                    >
                      {msg.role === 'assistant' ? renderFormattedLines(msg.content) : msg.content}
                    </div>

                    {msg.recommendations && msg.recommendations.length > 0 && (
                      <div className="mt-2.5 w-[90%] space-y-2">
                        {msg.recommendations.map((rec) => (
                          <button
                            key={`${rec.kind}-${rec.id}`}
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              openBooking({ kind: rec.kind, id: rec.id });
                            }}
                            className="btn-editorial group flex w-full items-center justify-between gap-3 border border-[#D4A86A]/35 bg-[#141413] px-3.5 py-2.5 text-left hover:border-[#D4A86A] hover:bg-[#1B1915] cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-serif-editorial text-[17px] leading-snug text-[#F6F2EA]">
                                {rec.title}
                              </p>
                              <p className="mt-0.5 text-[11px] font-medium text-[#EBD2A8] tabular-nums-strict">
                                {rec.priceLabel}
                              </p>
                            </div>
                            <span className="inline-flex shrink-0 items-center gap-1 bg-[#D4A86A] px-2.5 py-1.5 text-[11px] font-semibold text-[#0C0C0B] transition-colors group-hover:bg-[#EBD2A8]">
                              <span>{t.chat.bookThis}</span>
                              <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}

                {loading && (
                  <div className="inline-flex items-center gap-2 border border-[#F6F2EA]/12 bg-[#141413] px-4 py-2.5 text-xs text-[#EBD2A8]">
                    <span>
                      {locale === 'es' ? 'Consultando programación...' : 'Checking schedule...'}
                    </span>
                  </div>
                )}

                {messages.length <= 2 && !loading && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {t.chat.chips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => sendMessage(chip)}
                        className="border border-[#F6F2EA]/16 bg-[#141413] px-3 py-1.5 text-[11.5px] text-[#F6F2EA]/82 transition-colors hover:border-[#D4A86A] hover:text-[#EBD2A8] active:scale-[0.98] cursor-pointer"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}

                <div ref={endRef} />
              </div>

              {/* Input + Direct WhatsApp Footer */}
              <div className="shrink-0 border-t border-[#F6F2EA]/12 bg-[#111110] p-3.5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendMessage(input);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={t.chat.placeholder}
                    className="min-w-0 flex-1 border border-[#F6F2EA]/18 bg-[#181816] px-3.5 py-2.5 text-[13px] text-[#F6F2EA] placeholder:text-[#F6F2EA]/42 focus:border-[#D4A86A] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className="flex h-[40px] w-[40px] shrink-0 items-center justify-center bg-[#D4A86A] text-[#0C0C0B] transition-colors hover:bg-[#EBD2A8] disabled:opacity-35 active:scale-95 cursor-pointer"
                    aria-label={locale === 'es' ? 'Enviar pregunta' : 'Send message'}
                  >
                    <Send className="h-4 w-4" strokeWidth={1.7} />
                  </button>
                </form>

                <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5 text-[11px] text-[#F6F2EA]/55">
                  <span>{locale === 'es' ? '¿Prefieres atención directa?' : 'Prefer direct attention?'}</span>
                  {hasWhatsapp ? (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-[#EBD2A8] hover:underline"
                    >
                      <WhatsAppGlyph className="h-3 w-3" />
                      <span>WhatsApp</span>
                    </a>
                  ) : (
                    <Link
                      href="/contacto"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1.5 font-medium text-[#EBD2A8] hover:underline"
                    >
                      <WhatsAppGlyph className="h-3 w-3" />
                      <span>{locale === 'es' ? 'Ir a contacto' : 'Contact page'}</span>
                    </Link>
                  )}
                </div>
              </div>
            </motion.section>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
