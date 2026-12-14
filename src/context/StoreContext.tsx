'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getTomorrowIso } from '@/lib/format';
import type { Activity, AmasEvent, Currency, Locale, Plan, SiteSettings } from '@/types/amas';

export interface BookingIntent {
  kind: 'plan' | 'activity' | 'event';
  id: string;
  visitDate?: string;
  adults?: number;
  children?: number;
}

interface StoreContextValue {
  locale: Locale;
  currency: Currency;
  setLocale: (loc: Locale) => void;
  setCurrency: (cur: Currency) => void;
  toggleLocale: () => void;
  toggleCurrency: () => void;
  settings: SiteSettings;
  plans: Plan[];
  activities: Activity[];
  events: AmasEvent[];
  refreshStore: () => Promise<void>;
  bookingIntent: BookingIntent | null;
  openBooking: (intent: BookingIntent) => void;
  closeBooking: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

interface StoreProviderProps {
  initialSettings: SiteSettings;
  initialPlans: Plan[];
  initialActivities: Activity[];
  initialEvents: AmasEvent[];
  children: React.ReactNode;
}

export function StoreProvider({
  initialSettings,
  initialPlans,
  initialActivities,
  initialEvents,
  children,
}: StoreProviderProps) {
  const [locale, setLocaleState] = useState<Locale>('es');
  const [currency, setCurrencyState] = useState<Currency>('COP');
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [plans, setPlans] = useState<Plan[]>(initialPlans);
  const [activities, setActivities] = useState<Activity[]>(initialActivities);
  const [events, setEvents] = useState<AmasEvent[]>(initialEvents);
  const [bookingIntent, setBookingIntent] = useState<BookingIntent | null>(null);

  useEffect(() => {
    try {
      const savedLocale = localStorage.getItem('amas_locale');
      const savedCurrency = localStorage.getItem('amas_currency');

      if (savedLocale === 'es' || savedLocale === 'en') {
        setLocaleState(savedLocale);
        document.documentElement.lang = savedLocale;
      } else {
        const browserLangs =
          Array.isArray(navigator.languages) && navigator.languages.length > 0
            ? navigator.languages
            : [navigator.language || 'es'];
        const primary = (browserLangs[0] || 'es').toLowerCase();
        const detectedLocale: Locale = primary.startsWith('es') ? 'es' : 'en';
        setLocaleState(detectedLocale);
        document.documentElement.lang = detectedLocale;

        if (!savedCurrency) {
          setCurrencyState(detectedLocale === 'es' ? 'COP' : 'USD');
        }
      }

      if (savedCurrency === 'COP' || savedCurrency === 'USD') {
        setCurrencyState(savedCurrency);
      }
    } catch {
      // ignore storage issues
    }
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem('amas_locale', next);
    } catch {}
  }, []);

  const setCurrency = useCallback((next: Currency) => {
    setCurrencyState(next);
    try {
      localStorage.setItem('amas_currency', next);
    } catch {}
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => {
      const next: Locale = prev === 'es' ? 'en' : 'es';
      document.documentElement.lang = next;
      try {
        localStorage.setItem('amas_locale', next);
      } catch {}
      return next;
    });
  }, []);

  const toggleCurrency = useCallback(() => {
    setCurrencyState((prev) => {
      const next: Currency = prev === 'COP' ? 'USD' : 'COP';
      try {
        localStorage.setItem('amas_currency', next);
      } catch {}
      return next;
    });
  }, []);

  const refreshStore = useCallback(async () => {
    try {
      const res = await fetch('/api/store', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as {
        settings: SiteSettings;
        plans: Plan[];
        activities: Activity[];
        events: AmasEvent[];
      };
      setSettings(data.settings);
      setPlans(data.plans);
      setActivities(data.activities);
      setEvents(data.events);
    } catch {
      // keep existing snapshot
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const theme = settings.decorationTheme || 'none';
    if (theme === 'none') {
      root.removeAttribute('data-season');
      root.style.removeProperty('--season-custom-accent');
    } else {
      root.setAttribute('data-season', theme);
      if (theme === 'custom' && settings.customAccentHex) {
        root.style.setProperty('--season-custom-accent', settings.customAccentHex);
      } else {
        root.style.removeProperty('--season-custom-accent');
      }
    }
    return () => {
      root.removeAttribute('data-season');
      root.style.removeProperty('--season-custom-accent');
    };
  }, [settings.decorationTheme, settings.customAccentHex]);

  const openBooking = useCallback((intent: BookingIntent) => {
    setBookingIntent({
      visitDate: getTomorrowIso(),
      adults: 1,
      children: 0,
      ...intent,
    });
  }, []);

  const closeBooking = useCallback(() => {
    setBookingIntent(null);
  }, []);

  const value = useMemo(
    () => ({
      locale,
      currency,
      setLocale,
      setCurrency,
      toggleLocale,
      toggleCurrency,
      settings,
      plans,
      activities,
      events,
      refreshStore,
      bookingIntent,
      openBooking,
      closeBooking,
    }),
    [
      locale,
      currency,
      setLocale,
      setCurrency,
      toggleLocale,
      toggleCurrency,
      settings,
      plans,
      activities,
      events,
      refreshStore,
      bookingIntent,
      openBooking,
      closeBooking,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
