import type { Metadata } from 'next';
import Link from 'next/link';
import { Foot, Top } from '@/components/top';
import { Form, Submit } from '@/components/client';
import { jobAction, searchAction } from '../actions';
import { q, one } from '@/lib/db';
import { ready } from '@/lib/session';
import { sourcesOn } from '@/lib/jobs';
import { AskBox } from '@/components/ask';

export const metadata: Metadata = { title: 'Your matched jobs', robots: { index: false } };
const TABS = [['new', 'New matches'], ['saved', 'Saved'], ['applied', 'Applied'], ['hidden', 'Hidden']] as const;

export default async function Jobs({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { u, p } = await ready(), tab = (await searchParams).tab ?? 'new';
  const jobs = await q('select * from jobs where user_id=$1 and status=$2 order by score desc, found_at desc limit 200', [u.id, TABS.some(t => t[0] === tab) ? tab : 'new']);
  const counts = Object.fromEntries((await q('select status, count(*)::int n from jobs where user_id=$1 group by status', [u.id])).map(r => [r.status, r.n]));
  const last = await one('select at from searches where user_id=$1 order by at desc limit 1', [u.id]);
  const src = sourcesOn(), w = p.wants;
  return <><Top here="/jobs" /><main className="wrap section stack-lg">
    <div className="row between" style={{ alignItems: 'flex-end' }}>
      <div className="stack"><h1>Jobs for you</h1><p className="dim">Looking for <b>{w.roles.join(', ')}</b>{w.location && <> near <b>{w.location}</b></>}{w.mode !== 'any' && <> · {w.mode}</>}. <Link href="/profile">Change</Link></p>
        {last && <p className="dim small">Last search {new Date(last.at).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Johannesburg' })}</p>}</div>
      <Form action={searchAction} className="stack"><Submit busy="Searching the web… up to a minute">Search for new jobs</Submit></Form>
    </div>
    <AskBox examples={false} where={{ mode: w.mode, location: w.location }} />
    {!src.firecrawl && !src.adzuna && <p className="msg info small">Right now JobFinder searches the free remote-job boards. The full web search across LinkedIn Jobs, Indeed, PNet, Careers24 and company sites switches on once its key is added.</p>}
    <nav className="row" aria-label="Job lists">{TABS.map(([k, t]) => <Link key={k} href={`/jobs?tab=${k}`} className={`btn small ${tab === k ? '' : 'line'}`} aria-current={tab === k ? 'page' : undefined}>{t} ({counts[k] ?? 0})</Link>)}</nav>
    {!jobs.length && <div className="card soft stack"><h3>{tab === 'new' ? 'No new matches yet' : 'Nothing here yet'}</h3><p className="dim">{tab === 'new' ? 'Press “Search for new jobs”. New adverts appear every day, so search again tomorrow.' : 'Use the buttons on a job to move it here.'}</p></div>}
    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }} className="stack">
      {jobs.map(j => <li key={j.id} className="card job fade">
        <span className={`score ${j.score >= 75 ? 'hi' : j.score >= 55 ? 'mid' : ''}`} title="How well this job fits you, out of 100">{j.score}</span>
        <div className="stack" style={{ gap: 4 }}>
          <h3><a href={j.url} target="_blank" rel="noopener noreferrer nofollow">{j.title}</a></h3>
          <p className="dim small">{[j.company, j.location, j.mode, j.posted && `posted ${j.posted}`, j.source].filter(Boolean).join(' · ')}</p>
          {j.why && <p className="small"><b>Why it fits:</b> {j.why}</p>}
          {j.snippet && <p className="dim small" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{j.snippet}</p>}
        </div>
        <div className="acts row" style={{ justifyContent: 'flex-end' }}>
          <a className="btn small" href={j.url} target="_blank" rel="noopener noreferrer nofollow">View and apply ↗</a>
          <Link className="btn line small" href={`/tailor?job=${j.id}`}>Tailor my CV</Link>
          {([['saved', 'Save'], ['applied', 'I applied'], ['hidden', 'Hide'], ['new', 'Move back']] as const).filter(([s]) => s !== j.status && (s !== 'new' || j.status !== 'new')).map(([s, t]) =>
            <form key={s} action={jobAction}><input type="hidden" name="id" value={j.id} /><input type="hidden" name="status" value={s} /><Submit className="btn line small" busy="…">{t}</Submit></form>)}
        </div>
      </li>)}
    </ul>
    <p className="dim small">Always apply on the employer’s or job board’s own site. A real employer never asks you to pay for a job.</p>
  </main><Foot /></>;
}
