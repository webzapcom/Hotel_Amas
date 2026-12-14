import {
  BRAND_QUOTES,
  GREEN_EXPERIENCES,
  OPTIONAL_RETREAT_EXTRAS,
  RETREAT_CONEXION_DAYS,
  RETREAT_CYCLES,
} from '@/data/seed';
import { formatEventDisplayDate, formatMoney } from '@/lib/format';
import type { Currency, HotelAmasDB, Locale } from '@/types/amas';

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRecommendation {
  kind: 'plan' | 'activity' | 'event';
  id: string;
  title: string;
  priceLabel: string;
  meta: string;
}

export interface ChatResponsePayload {
  reply: string;
  recommendations: ChatRecommendation[];
  provider: 'gemini' | 'openai' | 'grounded-engine';
}

function buildSystemKnowledge(db: HotelAmasDB, locale: Locale, currency: Currency): string {
  const rate = db.settings.copPerUsd;
  const activePlans = db.plans
    .filter((p) => p.active)
    .map(
      (p) =>
        `- [PLAN id=${p.id}] ${p.name[locale]} (${p.category}): ${formatMoney(p.priceCop, currency, rate, locale)} ${p.priceUnit[locale]}. Duración: ${p.duration[locale]}. Horario: ${p.schedule[locale]}. Incluye: ${p.inclusions[locale].join('; ')}.`
    )
    .join('\n');

  const activeActivities = db.activities
    .filter((a) => a.active)
    .map(
      (a) =>
        `- [ACTIVIDAD id=${a.id}] ${a.name[locale]}: ${formatMoney(a.priceCop, currency, rate, locale)} | Cupo: ${a.capacityLabel[locale]} | Duración: ${a.duration[locale]} | Horario: ${a.schedule[locale]}`
    )
    .join('\n');

  const activeEvents = db.events
    .filter((e) => e.status === 'published')
    .map(
      (e) =>
        `- [EVENTO id=${e.id}] ${e.title[locale]} (${e.type === 'recurring' ? e.recurrenceLabel[locale] : formatEventDisplayDate(e, locale)}): ${formatMoney(e.priceCop, currency, rate, locale)}. Cupos: ${Math.max(0, e.capacity - e.spotsBooked)}/${e.capacity}.`
    )
    .join('\n');

  const retreatSummary = RETREAT_CONEXION_DAYS.map(
    (d) =>
      `${d.title[locale]} (${d.theme[locale]}): ${d.items.map((i) => `${i.time} ${i.title[locale]}`).join(', ')}`
  ).join('\n');

  const extras = OPTIONAL_RETREAT_EXTRAS.map(
    (ex) => `- ${ex.name[locale]}: ${formatMoney(ex.priceCop, currency, rate, locale)}`
  ).join('\n');

  return `You are the official AI concierge for Hotel Amas (Integral Wellness & Thermal Sanctuary Hotel).
STRICT RULES:
1. Reply in ${locale === 'es' ? 'Spanish' : 'English'} (unless the user writes in the other language).
2. NEVER invent prices, phone numbers, addresses, discounts, or schedules. If priceCop is null, clearly state "Tarifa por definir" / "Rate upon request" and invite the user to submit a booking request.
3. Keep important terminology exact:
   - Alphabiotismo (1 guest every 30 min, max 8/day)
   - Terapia NTC (1 individual space, 30 min) AND Medicina Tradicional China are TWO DISTINCT therapies.
   - Day 5 includes "Terapia de Termales" (at 10:00 a.m.).
4. Mention relevant capacities and day rules accurately (e.g. Massages 50 min & Turco operate Sat–Sun; Yoga at 6:30 a.m. or 6:00 p.m.; Group Ice Contrast serves 15 pax base or up to 30 with extra instructor & tubs).

CONTACT & GENERAL:
- Tagline: ${BRAND_QUOTES.tagline[locale]}
- Location: ${db.settings.contactLocation[locale]}
- Hours: ${db.settings.contactHours[locale]}
- Protocol: ${BRAND_QUOTES.protocolNotice[locale]}
- Retreat Entry Cycles (5D/4N): ${RETREAT_CYCLES.map((c) => c[locale]).join(' | ')}

PLANS & RETREATS:
${activePlans}

5-DAY CONEXIÓN · RENUEVA SCHEDULE:
${retreatSummary}

INDIVIDUAL ACTIVITIES (22 standalone experiences):
${activeActivities}

OPTIONAL ADD-ONS:
${extras}

EVENTS:
${activeEvents || 'No published events right now.'}`;
}

function findRelevantRecommendations(
  message: string,
  db: HotelAmasDB,
  locale: Locale,
  currency: Currency
): ChatRecommendation[] {
  const q = message.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const rate = db.settings.copPerUsd;
  const recs: ChatRecommendation[] = [];

  if (/(retiro|conexion|renueva|5 dias|4 noches|ciclo|itinerario|retreat|5 day)/.test(q)) {
    const ret = db.plans.find((p) => p.id === 'retiro-conexion-renueva');
    if (ret) {
      recs.push({
        kind: 'plan',
        id: ret.id,
        title: ret.name[locale],
        priceLabel: formatMoney(ret.priceCop, currency, rate, locale),
        meta: ret.duration[locale],
      });
    }
  }

  if (/(pasadia|1 dia|escapada|fin de semana|combo|grupo|day pass|weekend)/.test(q)) {
    for (const p of db.plans.filter((x) => x.id !== 'retiro-conexion-renueva').slice(0, 2)) {
      recs.push({
        kind: 'plan',
        id: p.id,
        title: p.name[locale],
        priceLabel: formatMoney(p.priceCop, currency, rate, locale),
        meta: p.duration[locale],
      });
    }
  }

  for (const a of db.activities.filter((x) => x.active)) {
    const nameNorm = a.name.es.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const tokens = nameNorm.split(/\s+/).filter((t) => t.length >= 4);
    if (
      tokens.some((tok) => q.includes(tok)) ||
      (q.includes('masaje') && a.category === 'masajes_facial') ||
      (q.includes('hielo') && a.id.includes('hielo')) ||
      (q.includes('ntc') && a.id === 'act-terapia-ntc') ||
      (q.includes('china') && a.id === 'act-medicina-tradicional-china') ||
      (q.includes('contraste') && a.id === 'act-contraste-grupal')
    ) {
      recs.push({
        kind: 'activity',
        id: a.id,
        title: a.name[locale],
        priceLabel: formatMoney(a.priceCop, currency, rate, locale),
        meta: a.capacityLabel[locale],
      });
    }
  }

  if (/(evento|event|sonido|fuego|contraste)/.test(q)) {
    for (const ev of db.events.filter((e) => e.status === 'published').slice(0, 2)) {
      recs.push({
        kind: 'event',
        id: ev.id,
        title: ev.title[locale],
        priceLabel: formatMoney(ev.priceCop, currency, rate, locale),
        meta: formatEventDisplayDate(ev, locale),
      });
    }
  }

  const seen = new Set<string>();
  return recs
    .filter((r) => {
      const k = `${r.kind}:${r.id}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, 3);
}

function runGroundedConcierge(
  message: string,
  db: HotelAmasDB,
  locale: Locale,
  currency: Currency
): ChatResponsePayload {
  const raw = message.trim();
  const q = raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const rate = db.settings.copPerUsd;
  const recommendations = findRelevantRecommendations(raw, db, locale, currency);
  const fmt = (cop: number | null) => formatMoney(cop, currency, rate, locale);

  // 5-Day Retreat
  if (/(retiro|conexion|renueva|5 dias|4 noches|itinerario|ciclo|retreat|guatavita|catedral)/.test(q)) {
    const ret = db.plans.find((p) => p.id === 'retiro-conexion-renueva');
    return {
      provider: 'grounded-engine',
      recommendations,
      reply:
        locale === 'es'
          ? `Nuestro plan insignia **CONEXIÓN · RENUEVA** es un Retiro de Bienestar Integral de **5 días y 4 noches** (${fmt(ret?.priceCop ?? null)}).\n\n• **Ciclos de ingreso:** Lunes–Viernes, Martes–Sábado y Jueves–Lunes (check-in 2:00 p. m., check-out Día 5 a las 12:00 m.).\n• **Incluye:** Inmersión en hielo, contraste frío-calor, termales e Eolo-hidropresión, jacuzzi con infusión herbal, cámara de turco, Camilla Ceragem, Alphabiotismo, Terapia NTC, Medicina Tradicional China, AcuaRunas, Yoga, masajes (relajante, deportivo y linfático), 2 talleres de cocina consciente, cata de kombuchas y paseo Guatavita–Catedral de Sal.\n\nPuedes explorar los horarios día por día en **/retiro-conexion** o solicitar tu cupo en la tarjeta de abajo.`
          : `Our signature retreat **CONEXIÓN · RENUEVA** is a **5-day / 4-night** comprehensive wellness journey (${fmt(ret?.priceCop ?? null)}).\n\n• **Weekly cycles:** Mon–Fri, Tue–Sat, and Thu–Mon (check-in 2:00 p.m., check-out 12:00 p.m.).\n• **Includes:** Guided ice immersion, cold-heat contrast, thermal & hydro-pressure pools, herbal jacuzzi, steam chamber, Ceragem, Alphabiotism, NTC Therapy, Traditional Chinese Medicine, AcuaRunas, Yoga, personalized massages, 2 cooking workshops, kombucha tasting, and Guatavita–Salt Cathedral excursion.`,
    };
  }

  // Group Ice Contrast 15 -> 30 pax
  if (/(contraste|grupo|hielo|15|30|tina|instructor|ice)/.test(q)) {
    return {
      provider: 'grounded-engine',
      recommendations,
      reply:
        locale === 'es'
          ? `En **Inmersión en Hielo y Contraste** manejamos dos modalidades individuales o grupales:\n• **Inmersión en hielo estándar:** cupo máximo de **5 personas** (no personalizada).\n• **Terapia de Contraste Grupal (15 personas):** base de 15 participantes; si el grupo es de **16 hasta 30 personas**, se suma **otro instructor y tinas adicionales con costo adicional**.\n\nTodas las inmersiones siguen protocolo de seguridad y adaptación a cada participante.`
          : `For **Ice Immersion & Contrast** we offer:\n• **Standard Ice Immersion:** capped at **5 guests** (non-personalized).\n• **Group Contrast Therapy:** base for **15 guests**; groups of **16 to 30 guests** include an additional instructor and extra ice tubs at extra cost.`,
    };
  }

  // Weekends: Massages & Turco
  if (/(masaje|turco|sabado|domingo|fin de semana|shiatsu|deportivo|linfatico|relajante|massage|steam)/.test(q)) {
    return {
      provider: 'grounded-engine',
      recommendations,
      reply:
        locale === 'es'
          ? `**Masajes personalizados y Cámara de Vapor (Turco):**\n• **Masajes (50 min):** Deportivo, Relajante, Linfático y Shiatsu. Venta independiente disponible **sábados y domingos**.\n• **Turco:** capacidad de **15 personas** por turno, los **sábados y domingos desde las 9:00 a. m. hasta el cierre (9:00 – 10:00 p. m.)**.\n• También puedes combinar tu visita reservando por separado el **Jacuzzi con Ritual de Infusiones Herbales** (5 jacuzzis × 8 personas).`
          : `**Personalized Massages & Steam Chamber (Turco):**\n• **Massages (50 min):** Sports, Relaxing, Lymphatic, and Shiatsu — standalone sales **Saturdays & Sundays**.\n• **Steam Chamber:** **15 guests** per shift, **Saturdays & Sundays 9:00 a.m. to closing (9:00–10:00 p.m.)**.`,
    };
  }

  // Clinical / Holistic Therapies (Alphabiotismo, Ceragem, Infrarroja, NTC, MTC, Sueros)
  if (/(alphabiotismo|alfabetismo|ceragem|infrarroj|ntc|china|suero|terapia|facial|yoga|acuaruna|sonido|meditacion)/.test(q)) {
    return {
      provider: 'grounded-engine',
      recommendations,
      reply:
        locale === 'es'
          ? `Nuestras **terapias individuales y grupales** cuentan con cupos controlados por turno:\n• **Alphabiotismo:** 1 persona cada 30 min (máx. 8 sesiones/día).\n• **Terapia NTC:** 1 espacio individual (30 min) — distinta a **Medicina Tradicional China**.\n• **Camilla Ceragem:** 2 camillas disponibles (40 a 50 min).\n• **Luz Infrarroja:** 2 equipos en turnos cada 40 min.\n• **Aplicación de Sueros:** 2 puestos (requiere valoración médica y supervisión profesional).\n• **Yoga (4 terapias):** hasta 25 personas (6:30 a. m. o 6:00 p. m.).\n• **Meditación y respiración consciente:** 1 h 15 min.`
          : `Our **individual & group therapies** operate by strict shift capacity:\n• **Alphabiotism:** 1 guest every 30 min (max 8/day).\n• **NTC Therapy:** 1 individual space (30 min) — distinct from **Traditional Chinese Medicine**.\n• **Ceragem Bed:** 2 beds (40–50 min).\n• **Infrared Light:** 2 units every 40 min.\n• **IV Drips:** 2 stations (prior medical evaluation required).\n• **Yoga (4 therapies):** up to 25 guests (6:30 a.m. or 6:00 p.m.).\n• **Meditation & Breathwork:** 1h 15m.`,
    };
  }

  // Short plans / upcoming packages
  if (/(pasadia|plan corto|escapada|combo|day pass|short stay)/.test(q) && db.plans.filter((p) => p.active).length <= 1) {
    return {
      provider: 'grounded-engine',
      recommendations: recommendations.length
        ? recommendations
        : db.plans.slice(0, 1).map((p) => ({
            kind: 'plan' as const,
            id: p.id,
            title: p.name[locale],
            priceLabel: fmt(p.priceCop),
            meta: p.duration[locale],
          })),
      reply:
        locale === 'es'
          ? `Actualmente nuestro plan oficial publicado es el **Retiro CONEXIÓN · RENUEVA (5 Días / 4 Noches)**. Próximamente anunciaremos planes de menor duración en la sección **/planes**.\n\nMientras tanto, puedes reservar de forma independiente cualquiera de nuestras **22 actividades** (termales, jacuzzi herbal, sauna, turco, hielo, Ceragem, Alphabiotismo, Terapia NTC, Medicina Tradicional China, yoga o masajes de fin de semana).`
          : `Our official published program right now is the **CONEXIÓN · RENUEVA Retreat (5 Days / 4 Nights)**. Shorter plans will be announced soon under **/planes**.\n\nIn the meantime, all **22 individual activities** can be booked independently.`,
    };
  }

  // Booking & Pricing
  if (/(precio|tarifa|costo|cuanto|vale|reserv|price|rate|book)/.test(q)) {
    const samplePlans = db.plans
      .filter((p) => p.active)
      .slice(0, 4)
      .map((p) => `• **${p.name[locale]}** — ${fmt(p.priceCop)} (${p.duration[locale]})`)
      .join('\n');
    return {
      provider: 'grounded-engine',
      recommendations: recommendations.length
        ? recommendations
        : db.plans.slice(0, 3).map((p) => ({
            kind: 'plan' as const,
            id: p.id,
            title: p.name[locale],
            priceLabel: fmt(p.priceCop),
            meta: p.duration[locale],
          })),
      reply:
        locale === 'es'
          ? `Así operan hoy nuestros planes y tarifas en **Hotel Amas**:\n\n${samplePlans}\n\nLas tarifas definitivas en COP/USD se están terminando de confirmar; ya puedes **registrar tu pre-reserva en la web** escogiendo fecha, ciclo o turno para asegurar tu cupo y recibir cotización inmediata.`
          : `Here are our current plans at **Hotel Amas**:\n\n${samplePlans}\n\nFinal COP/USD pricing is currently being finalized; you can **submit a booking request directly** below to lock your preferred cycle or activity turn.`,
    };
  }

  // Green Zones
  if (/(verde|naturaleza|caminata|represa|fogata|kombucha|cocina|green|walk|fire)/.test(q)) {
    const list = GREEN_EXPERIENCES.slice(0, 4)
      .map((g) => `• **${g.title[locale]}** (${g.meta[locale]})`)
      .join('\n');
    return {
      provider: 'grounded-engine',
      recommendations,
      reply:
        locale === 'es'
          ? `Las **Zonas Verdes de Hotel Amas** integran naturaleza y contemplación:\n\n${list}\n• **Rincón de pausa** con hamacas, mantas, lectura y journaling.`
          : `**Hotel Amas Green Zones** unite mountain nature and stillness:\n\n${list}\n• **Pause corner** with hammocks, blankets, reading, and journaling.`,
    };
  }

  return {
    provider: 'grounded-engine',
    recommendations: db.plans.slice(0, 3).map((p) => ({
      kind: 'plan' as const,
      id: p.id,
      title: p.name[locale],
      priceLabel: fmt(p.priceCop),
      meta: p.duration[locale],
    })),
    reply:
      locale === 'es'
        ? `¡Bienvenido a **Hotel Amas**! *"No es solo una estadía. Es una experiencia para volver a sentirte bien."*\n\nAquí puedes vivir:\n• **Retiro CONEXIÓN · RENUEVA (5 Días · 4 Noches)** con ingresos Lun–Vie, Mar–Sáb o Jue–Lun\n• **Pasadías, Escapadas y Combos** (Jacuzzi Herbal + Masaje 50 min)\n• **22 Actividades Individuales** con cupo controlado: Termales (24 pax), Jacuzzis (5×8 pax), Sauna/Turco (15 pax), Hielo (5 o 15–30 pax), Ceragem, Luz Infrarroja, Alphabiotismo, Terapia NTC, Medicina Tradicional China, Sueros, Masajes, Yoga y Baño de Sonido.\n\nPregúntame por cualquier terapia, horario o elige una opción abajo.`
        : `Welcome to **Hotel Amas**! *"It is not just a stay. It is an experience to feel whole again."*\n\nExplore:\n• **CONEXIÓN · RENUEVA Retreat (5 Days / 4 Nights)** (Mon–Fri, Tue–Sat, Thu–Mon)\n• **Day Passes, Weekend Escapes & Combos**\n• **22 Standalone Activities** with controlled turn capacities.\n\nAsk me about any therapy, schedule, or tap an option below.`,
  };
}

export async function generateConciergeReply(
  history: ChatTurn[],
  userMessage: string,
  db: HotelAmasDB,
  locale: Locale,
  currency: Currency
): Promise<ChatResponsePayload> {
  const recommendations = findRelevantRecommendations(userMessage, db, locale, currency);
  const systemPrompt = buildSystemKnowledge(db, locale, currency);

  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (geminiKey) {
    try {
      const contents = [
        ...history.slice(-6).map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        { role: 'user', parts: [{ text: userMessage }] },
      ];
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: { temperature: 0.35, maxOutputTokens: 520 },
          }),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          return { reply: text, recommendations, provider: 'gemini' };
        }
      }
    } catch {
      // Fall through cleanly
    }
  }

  const openAiKey = (process.env.OPENAI_API_KEY || '').trim();
  if (openAiKey) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 0.35,
          max_tokens: 520,
          messages: [
            { role: 'system', content: systemPrompt },
            ...history.slice(-6),
            { role: 'user', content: userMessage },
          ],
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text) {
          return { reply: text, recommendations, provider: 'openai' };
        }
      }
    } catch {
      // Fall through cleanly
    }
  }

  return runGroundedConcierge(userMessage, db, locale, currency);
}
