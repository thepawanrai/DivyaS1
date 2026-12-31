import type { MetadataRoute } from 'next';
import { SITEMAP_PATHS } from '@/lib/server/dsv2Backend';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
  const now = new Date();
  return SITEMAP_PATHS.map((routePath) => ({
    url: `${baseUrl}${routePath}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: routePath === '/' ? 1.0 : routePath.startsWith('/programs') ? 0.9 : 0.8,
  }));
}
