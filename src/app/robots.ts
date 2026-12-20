import type { MetadataRoute } from 'next';
const base = process.env.APP_URL || 'https://jobfinder.aifundi.io';
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/start', '/jobs', '/cv', '/tailor', '/ask', '/stop', '/linkedin', '/profile', '/account', '/admin'] }], sitemap: `${base}/sitemap.xml`, host: base };
}
