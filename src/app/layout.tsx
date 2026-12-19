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
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs><symbol id="mark" viewBox="36 194 480 404"><circle cx="281" cy="253" r="51" fill="#FF5F4A" /><circle cx="99.5" cy="534.5" r="55.5" fill="#053B50" /><circle cx="453.5" cy="534.5" r="55.5" fill="#00728F" /><path fill="#053B50" d="M217 284C245 366 300 451 415 473C388 486 378 516 384 555C352 530 336 499 312 462C296 437 274 425 249 425C215 425 191 449 188 480C186 506 180 526 171 543C172 488 140 458 83 464C114 450 141 430 156 404C178 366 196 326 217 284Z" /><path fill="#00728F" d="M333 298C342 298 350 303 354 312L393 394C408 425 436 450 474 464C420 461 366 450 324 424C298 407 288 382 288 353C288 324 306 300 333 298Z" /></symbol></defs></svg>
    {children}</body></html>;
}
