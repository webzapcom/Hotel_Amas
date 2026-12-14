import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { updateDb } from '@/lib/db';
import type { DecorationTheme, Plan, PlanCategory, SiteSettings } from '@/types/amas';

export const dynamic = 'force-dynamic';

const VALID_THEMES: DecorationTheme[] = [
  'none',
  'christmas',
  'halloween',
  'valentine',
  'newyear',
  'mothersday',
  'event_night',
  'custom',
];

const VALID_PLAN_CATS: PlanCategory[] = ['retiro', 'pasadia', 'escapada', 'combos', 'grupos'];

export async function PATCH(req: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      settings?: Partial<SiteSettings>;
      planCreate?: {
        nameEs: string;
        nameEn?: string;
        category?: PlanCategory;
        badgeEs?: string;
        durationEs: string;
        scheduleEs?: string;
        shortDescEs: string;
        priceCop?: number | null;
        priceUnitEs?: string;
        inclusionsEs?: string[];
        image?: string;
      };
      planDeleteId?: string;
      planUpdate?: {
        id: string;
        priceCop?: number | null;
        active?: boolean;
        featured?: boolean;
        nameEs?: string;
        durationEs?: string;
        scheduleEs?: string;
        shortDescEs?: string;
      };
      activityUpdate?: {
        id: string;
        priceCop?: number | null;
        active?: boolean;
        featured?: boolean;
        capacityLabelEs?: string;
        maxGuestsPerSlot?: number;
        durationEs?: string;
        scheduleEs?: string;
      };
    };

    const result = await updateDb((db) => {
      if (body.settings) {
        const s = body.settings;
        if (typeof s.copPerUsd === 'number' && s.copPerUsd >= 500 && s.copPerUsd <= 20000) {
          db.settings.copPerUsd = Math.round(s.copPerUsd);
        }
        if (s.decorationTheme && VALID_THEMES.includes(s.decorationTheme)) {
          db.settings.decorationTheme = s.decorationTheme;
        }
        if (typeof s.bannerEnabled === 'boolean') {
          db.settings.bannerEnabled = s.bannerEnabled;
        }
        if (s.bannerText) {
          db.settings.bannerText = {
            es: String(s.bannerText.es ?? db.settings.bannerText.es).slice(0, 180),
            en: String(s.bannerText.en ?? db.settings.bannerText.en).slice(0, 180),
          };
        }
        if (typeof s.customAccentHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(s.customAccentHex)) {
          db.settings.customAccentHex = s.customAccentHex;
        }
        if (typeof s.contactWhatsapp === 'string') {
          db.settings.contactWhatsapp = s.contactWhatsapp.replace(/[^0-9]/g, '').slice(0, 15);
        }
        if (typeof s.contactEmail === 'string') {
          db.settings.contactEmail = s.contactEmail.trim().slice(0, 140);
        }
        if (s.contactLocation) {
          db.settings.contactLocation = {
            es: String(s.contactLocation.es ?? db.settings.contactLocation.es).slice(0, 220),
            en: String(s.contactLocation.en ?? db.settings.contactLocation.en).slice(0, 220),
          };
        }
        if (s.contactHours) {
          db.settings.contactHours = {
            es: String(s.contactHours.es ?? db.settings.contactHours.es).slice(0, 240),
            en: String(s.contactHours.en ?? db.settings.contactHours.en).slice(0, 240),
          };
        }
        if (typeof s.contactMapsUrl === 'string') {
          db.settings.contactMapsUrl = s.contactMapsUrl.trim().slice(0, 500);
        }
        if (typeof s.googleSheetsWebhookUrl === 'string') {
          db.settings.googleSheetsWebhookUrl = s.googleSheetsWebhookUrl.trim().slice(0, 500);
        }
        if (Array.isArray(s.blockedDates)) {
          const cleanDates = Array.from(
            new Set(
              s.blockedDates
                .map((d) => String(d).trim())
                .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
            )
          ).sort();
          db.settings.blockedDates = cleanDates.slice(0, 120);
        }
      }

      if (body.planCreate?.nameEs?.trim()) {
        const pc = body.planCreate;
        const nameEs = pc.nameEs.trim().slice(0, 120);
        const nameEn = (pc.nameEn || nameEs).trim().slice(0, 120);
        const slug = nameEs
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 60);
        const id = `plan-${slug || 'custom'}-${Date.now().toString(36)}`;
        const cat: PlanCategory =
          pc.category && VALID_PLAN_CATS.includes(pc.category) ? pc.category : 'pasadia';
        const priceCop =
          typeof pc.priceCop === 'number' && pc.priceCop > 0 ? Math.round(pc.priceCop) : null;
        const durationEs = (pc.durationEs || 'Por definir').trim().slice(0, 80);
        const scheduleEs = (pc.scheduleEs || 'Según programación').trim().slice(0, 140);
        const shortDescEs = (pc.shortDescEs || '').trim().slice(0, 320);
        const inclusions = Array.isArray(pc.inclusionsEs)
          ? pc.inclusionsEs.map((s) => String(s).trim()).filter(Boolean).slice(0, 12)
          : [];
        const img =
          typeof pc.image === 'string' && pc.image.startsWith('/')
            ? pc.image
            : '/images/amas/herbal-jacuzzi-ritual.webp';
        const newPlan: Plan = {
          id,
          slug: id,
          category: cat,
          badge: { es: (pc.badgeEs || 'Nuevo Plan').slice(0, 50), en: (pc.badgeEs || 'New Plan').slice(0, 50) },
          name: { es: nameEs, en: nameEn },
          shortDesc: { es: shortDescEs, en: shortDescEs },
          description: { es: shortDescEs, en: shortDescEs },
          priceCop,
          priceUnit: {
            es: (pc.priceUnitEs || '/ persona').slice(0, 40),
            en: (pc.priceUnitEs || '/ guest').slice(0, 40),
          },
          pricingMode: 'per_person',
          defaultGuests: 1,
          duration: { es: durationEs, en: durationEs },
          schedule: { es: scheduleEs, en: scheduleEs },
          inclusions: { es: inclusions, en: inclusions },
          image: img,
          gallery: [img],
          featured: true,
          active: true,
        };
        db.plans.push(newPlan);
      }

      if (body.planDeleteId && body.planDeleteId !== 'retiro-conexion-renueva') {
        db.plans = db.plans.filter((p) => p.id !== body.planDeleteId);
      }

      if (body.planUpdate?.id) {
        const plan = db.plans.find((p) => p.id === body.planUpdate!.id);
        if (plan) {
          if (body.planUpdate.priceCop === null || body.planUpdate.priceCop === 0) {
            plan.priceCop = null;
          } else if (typeof body.planUpdate.priceCop === 'number' && body.planUpdate.priceCop > 0) {
            plan.priceCop = Math.round(body.planUpdate.priceCop);
          }
          if (typeof body.planUpdate.active === 'boolean') plan.active = body.planUpdate.active;
          if (typeof body.planUpdate.featured === 'boolean') plan.featured = body.planUpdate.featured;
          if (typeof body.planUpdate.nameEs === 'string' && body.planUpdate.nameEs.trim()) {
            plan.name.es = body.planUpdate.nameEs.trim().slice(0, 120);
          }
          if (typeof body.planUpdate.durationEs === 'string' && body.planUpdate.durationEs.trim()) {
            plan.duration.es = body.planUpdate.durationEs.trim().slice(0, 80);
          }
          if (typeof body.planUpdate.scheduleEs === 'string' && body.planUpdate.scheduleEs.trim()) {
            plan.schedule.es = body.planUpdate.scheduleEs.trim().slice(0, 140);
          }
          if (typeof body.planUpdate.shortDescEs === 'string' && body.planUpdate.shortDescEs.trim()) {
            plan.shortDesc.es = body.planUpdate.shortDescEs.trim().slice(0, 320);
          }
        }
      }

      if (body.activityUpdate?.id) {
        const act = db.activities.find((a) => a.id === body.activityUpdate!.id);
        if (act) {
          if (body.activityUpdate.priceCop === null || body.activityUpdate.priceCop === 0) {
            act.priceCop = null;
          } else if (
            typeof body.activityUpdate.priceCop === 'number' &&
            body.activityUpdate.priceCop > 0
          ) {
            act.priceCop = Math.round(body.activityUpdate.priceCop);
          }
          if (typeof body.activityUpdate.active === 'boolean') act.active = body.activityUpdate.active;
          if (typeof body.activityUpdate.featured === 'boolean') {
            act.featured = body.activityUpdate.featured;
          }
          if (
            typeof body.activityUpdate.capacityLabelEs === 'string' &&
            body.activityUpdate.capacityLabelEs.trim()
          ) {
            act.capacityLabel.es = body.activityUpdate.capacityLabelEs.trim().slice(0, 80);
          }
          if (
            typeof body.activityUpdate.maxGuestsPerSlot === 'number' &&
            body.activityUpdate.maxGuestsPerSlot >= 1
          ) {
            act.maxGuestsPerSlot = Math.min(100, Math.round(body.activityUpdate.maxGuestsPerSlot));
          }
          if (
            typeof body.activityUpdate.durationEs === 'string' &&
            body.activityUpdate.durationEs.trim()
          ) {
            act.duration.es = body.activityUpdate.durationEs.trim().slice(0, 80);
          }
          if (
            typeof body.activityUpdate.scheduleEs === 'string' &&
            body.activityUpdate.scheduleEs.trim()
          ) {
            act.schedule.es = body.activityUpdate.scheduleEs.trim().slice(0, 140);
          }
        }
      }

      return { settings: db.settings, plans: db.plans, activities: db.activities };
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Error guardando configuración.' }, { status: 500 });
  }
}
