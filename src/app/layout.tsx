import type { Metadata } from 'next';
import './globals.css';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Hotel Amas | Santuario Wellness, Termales & Retiro Conexión',
    template: '%s · Hotel Amas',
  },
  description:
    'Hotel Amas: santuario de bienestar holístico, piscinas termales, terapia de contraste e inmersión en hielo, retiros de 5 días y 4 noches, y terapias individuales con reserva directa.',
  keywords: [
    'Hotel Amas',
    'Retiro Conexión',
    'Santuario Wellness Colombia',
    'Piscinas Termales',
    'Inmersión en Hielo',
    'Alphabiotismo',
    'Terapia NTC',
    'Medicina Tradicional China',
    'Baño de Sonido',
    'Sueros Terapéuticos',
  ],
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'es_CO',
    alternateLocale: ['en_US'],
    url: SITE_URL,
    siteName: 'Hotel Amas',
    title: 'Hotel Amas · Santuario Wellness, Termales & Retiro Conexión',
    description:
      'Retiro de 5 días y 4 noches, termales, inmersión en hielo, Alphabiotismo, Terapia NTC, masajes de fin de semana y experiencias verdes.',
    images: [
      {
        url: '/images/amas/hero-sanctuary-lake.webp',
        width: 1400,
        height: 900,
        alt: 'Hotel Amas · Santuario de bienestar y arquitectura en madera frente al lago al amanecer',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hotel Amas · Santuario Wellness & Termales',
    description:
      'Retiro Conexión 5D/4N, circuito termal, contraste en hielo y 22 terapias integrales en Hotel Amas.',
    images: ['/images/amas/hero-sanctuary-lake.webp'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Clean Resort structured data with zero fabricated ratings or addresses
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Resort',
    name: 'Hotel Amas',
    description:
      'Santuario wellness especializado en el Retiro Conexión 5 días / 4 noches, terapias termales, inmersión en hielo, Alphabiotismo, Terapia NTC, acupuntura y descanso consciente.',
    url: SITE_URL,
    image: `${SITE_URL}/images/amas/hero-sanctuary-lake.webp`,
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'CO',
    },
    amenityFeature: [
      { '@type': 'LocationFeatureSpecification', name: 'Piscinas Termales', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Inmersión en Hielo', value: true },
      { '@type': 'LocationFeatureSpecification', name: '5 Jacuzzis Herbales', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Sauna y Turco', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Yoga y Baño de Sonido', value: true },
    ],
  };

  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=boska@400,500,600,700&f[]=satoshi@400,500,700&display=swap"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Manrope:wght@400;500;600;700&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="antialiased selection:bg-[#D4A86A]/30 selection:text-[#F6F2EA]">
        {children}
      </body>
    </html>
  );
}
