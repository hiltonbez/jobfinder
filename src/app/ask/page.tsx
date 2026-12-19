import type { Metadata } from 'next';
import Link from 'next/link';
import { Foot, Top } from '@/components/top';
import { AskBox } from '@/components/ask';
import { Allowance } from '@/components/allowance';
import { q } from '@/lib/db';
import { signedIn } from '@/lib/session';

export const metadata: Metadata = { title: 'Ask JobFinder', robots: { index: false } };

export default async function Ask({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const u = await signedIn(), pre = String((await searchParams).q ?? '').slice(0, 500);
  const past = await q(`select id, question, created_at, jsonb_array_length(results)::int n from asks where user_id=$1 order by created_at desc limit 30`, [u.id]);
  return <><Top here="/ask" /><main className="wrap narrow section stack-lg">
    <div className="stack"><h1>Ask JobFinder</h1>
      <p className="note">Ask for any kind of work, anywhere, in your own words. JobFinder works out what you mean, searches job sites and the wider web, and tells you what it found, best matches first.</p></div>
    <Allowance userId={u.id} brief />
    <AskBox value={pre} />
    {past.length > 0 && <section className="stack"><h2>Your questions</h2>
      <ul className="stack" style={{ listStyle: 'none', padding: 0, margin: 0 }}>{past.map(a => <li key={a.id} className="card row between" style={{ alignItems: 'center' }}>
        <div className="stack" style={{ gap: 2 }}><Link href={`/ask/${a.id}`} style={{ display: 'block' }}><b>{a.question}</b></Link>
          <span className="dim small">{new Date(a.created_at).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Johannesburg' })} · {a.n} result{a.n === 1 ? '' : 's'}</span></div>
        <Link className="btn line small" href={`/ask/${a.id}`}>Open</Link>
      </li>)}</ul></section>}
  </main><Foot /></>;
}
