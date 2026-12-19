import type { Metadata } from 'next';
import { Foot, Top } from '@/components/top';
export const metadata: Metadata = { title: 'Privacy notice', description: 'How JobFinder by AiFundi handles your CV, LinkedIn profile and job search data, in line with POPIA.', alternates: { canonical: '/privacy' } };
export const dynamic = 'force-static';
export default async function Privacy() {
  return <><Top pub /><main className="wrap narrow section stack">
    <h1>Privacy notice</h1><p className="dim">Last updated 19 December 2026</p>
    <h2>Who we are</h2><p>JobFinder is a free service run by AiFundi in South Africa. We follow the Protection of Personal Information Act (POPIA).</p>
    <h2>What we keep</h2><p>Your name, email address and a scrambled form of your password; the text of your CV and LinkedIn profile; your answers about the work you want; your new CV; your LinkedIn review; and the jobs we found for you. Your uploaded files are read in memory and not stored.</p>
    <h2>Why</h2><p>Only to improve your CV and LinkedIn profile and to find jobs for you. We do not sell or share your details, and there are no adverts.</p>
    <h2>Services we use</h2><p>With your permission, the text of your CV and LinkedIn profile is sent to Anthropic’s Claude AI to read and rewrite it. Your job search terms (job titles and location, never your name or contact details) are sent to job search services such as Firecrawl, Adzuna, Remotive and Arbeitnow.</p>
    <h2>Your rights</h2><p>You can see and change your details at any time, and delete your account and everything in it under Account. Questions or complaints: contact AiFundi through <a href="https://aifundi.io">aifundi.io</a>. You may also complain to the Information Regulator of South Africa.</p>
  </main><Foot /></>;
}
