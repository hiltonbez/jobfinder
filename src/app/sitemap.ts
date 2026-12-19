import type { MetadataRoute } from 'next';
const base = process.env.APP_URL || 'https://jobfinder.aifundi.io';
export default function sitemap(): MetadataRoute.Sitemap {
  const at = new Date('2026-12-19');
  return [['', 1, 'weekly'], ['/signup', .8, 'monthly'], ['/signin', .5, 'monthly'], ['/privacy', .3, 'yearly'], ['/terms', .3, 'yearly']].map(([p, priority, changeFrequency]) => ({ url: `${base}${p}`, lastModified: at, priority: priority as number, changeFrequency: changeFrequency as 'weekly' }));
}
