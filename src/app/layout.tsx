import type { Metadata, Viewport } from 'next';
import local from 'next/font/local';
import './globals.css';
const font = local({ src: '../fonts/figtree.woff2', weight: '300 900', variable: '--font', display: 'swap' });
const URL_ = process.env.APP_URL || 'https://jobfinder.aifundi.io';
export const metadata: Metadata = {
  metadataBase: new URL(URL_),
  title: { default: 'JobFinder: free AI job search, ATS CV and LinkedIn help | AiFundi', template: '%s | JobFinder by AiFundi' },
  description: 'Free AI job hunting tool. Upload your CV, get an ATS-ready CV to download, a LinkedIn profile review, and matching jobs from across the web. Made in South Africa, works worldwide.',
  applicationName: 'JobFinder by AiFundi', authors: [{ name: 'AiFundi', url: 'https://aifundi.io' }], creator: 'AiFundi', publisher: 'AiFundi',
  keywords: ['free job search', 'AI job finder', 'ATS CV', 'ATS resume checker', 'CV builder South Africa', 'LinkedIn profile review', 'jobs in South Africa', 'remote jobs', 'AiFundi'],
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: 'JobFinder by AiFundi', locale: 'en_ZA', url: '/', title: 'JobFinder: free AI job search, ATS CV and LinkedIn help', description: 'Upload your CV once. Get an ATS-ready CV, LinkedIn advice and matching jobs from across the web. Free and open source.' },
  twitter: { card: 'summary_large_image', title: 'JobFinder by AiFundi', description: 'Free AI job search, ATS-ready CV and LinkedIn help.' },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false }
};
export const viewport: Viewport = { themeColor: '#053B50', width: 'device-width', initialScale: 1 };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en-ZA" className={font.variable}><body>
    {children}</body></html>;
}
