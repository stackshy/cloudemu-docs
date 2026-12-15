import type { MetadataRoute } from 'next';
import { source, blogSource } from '@/lib/source';
import { SITE_URL } from '@/lib/seo';
import { EMULATORS, PROVIDERS } from '@/lib/emulators';
import { COMPARISONS } from '@/lib/compare';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/docs`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/changelog`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/blog`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/contributors`, changeFrequency: 'weekly', priority: 0.5 },
  ];

  const docs: MetadataRoute.Sitemap = source.getPages().map((p) => ({
    url: `${SITE_URL}${p.url}`,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  const blog: MetadataRoute.Sitemap = blogSource.getPages().map((p) => ({
    url: `${SITE_URL}${p.url}`,
    changeFrequency: 'monthly',
    priority: 0.5,
  }));

  const emulators: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/emulators`, changeFrequency: 'weekly', priority: 0.8 },
    ...PROVIDERS.map((p) => ({ url: `${SITE_URL}/emulators/${p}`, changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...EMULATORS.map((e) => ({ url: `${SITE_URL}${e.path}`, changeFrequency: 'monthly' as const, priority: 0.6 })),
  ];

  const compare: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/compare`, changeFrequency: 'monthly', priority: 0.7 },
    ...COMPARISONS.map((c) => ({ url: `${SITE_URL}/compare/${c.slug}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];

  return [...staticRoutes, ...docs, ...blog, ...emulators, ...compare];
}
