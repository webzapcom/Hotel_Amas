import { readDb } from '@/lib/db';
import { StoreProvider } from '@/context/StoreContext';
import { Navbar } from '@/components/Navbar';
import { SiteFooter } from '@/components/SiteFooter';
import { ReservationDrawer } from '@/components/ReservationDrawer';
import { AiConciergeWidget } from '@/components/AiConciergeWidget';
import { LuxuryCursor } from '@/components/LuxuryCursor';
import { SeasonalAmbientOverlay, SeasonalBanner } from '@/components/SeasonalDecorations';
import { PreloaderVeil } from '@/components/PreloaderVeil';

export const dynamic = 'force-dynamic';

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const db = await readDb();

  // Explicitly expose only non-secret settings to the client bundle
  const publicSettings = {
    copPerUsd: db.settings.copPerUsd,
    decorationTheme: db.settings.decorationTheme,
    bannerEnabled: db.settings.bannerEnabled,
    bannerText: db.settings.bannerText,
    customAccentHex: db.settings.customAccentHex,
    contactWhatsapp: db.settings.contactWhatsapp,
    contactEmail: db.settings.contactEmail,
    contactLocation: db.settings.contactLocation,
    contactHours: db.settings.contactHours,
    contactMapsUrl: db.settings.contactMapsUrl,
    blockedDates: db.settings.blockedDates || [],
    googleSheetsWebhookUrl: '',
  };

  return (
    <StoreProvider
      initialSettings={publicSettings}
      initialPlans={db.plans}
      initialActivities={db.activities}
      initialEvents={db.events}
    >
      <PreloaderVeil />
      <LuxuryCursor />
      <SeasonalAmbientOverlay />
      <div className="min-h-screen flex flex-col bg-[#0C0C0B] text-[#F6F2EA] relative">
        <SeasonalBanner />
        <Navbar />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <ReservationDrawer />
        <AiConciergeWidget />
      </div>
    </StoreProvider>
  );
}
