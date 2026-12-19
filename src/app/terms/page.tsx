import type { Metadata } from 'next';
import { Foot, Top } from '@/components/top';
export const metadata: Metadata = { title: 'Terms of use', description: 'Terms of use for JobFinder by AiFundi, the free AI job search tool.', alternates: { canonical: '/terms' } };
export const dynamic = 'force-static';
export default async function Terms() {
  return <><Top pub /><main className="wrap narrow section stack">
    <h1>Terms of use</h1><p className="dim">Last updated 19 December 2026</p>
    <p>JobFinder is free and provided as it is. We work hard to make it helpful, but we cannot promise you a job, and we are not a recruitment agency.</p>
    <p>AI can make mistakes. Check your new CV and LinkedIn text before you use them, and make sure everything is true.</p>
    <p>Jobs come from other websites. We do not check every advert. Apply on the employer’s or job board’s own site, and never pay anyone to get a job.</p>
    <p>Use JobFinder for your own job search only. Do not upload someone else’s CV without their permission, and do not try to misuse or overload the service.</p>
    <p>The JobFinder source code is open source under the MIT licence.</p>
  </main><Foot /></>;
}
