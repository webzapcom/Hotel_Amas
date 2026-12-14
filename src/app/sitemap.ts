import type { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes = [
    { path: '', priority: 1.0, changeFrequency: 'weekly' as const },
    { path: '/retiro-conexion', priority: 0.95, changeFrequency: 'weekly' as const },
    { path: '/planes', priority: 0.9, changeFrequency: 'weekly' as const },
    { path: '/actividades', priority: 0.9, changeFrequency: 'weekly' as const },
    { path: '/experiencias-verdes', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/eventos', priority: 0.85, changeFrequency: 'daily' as const },
    { path: '/contacto', priority: 0.75, changeFrequency: 'monthly' as const },
  ];

  return routes.map((r) => ({
    url: `${BASE_URL}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
