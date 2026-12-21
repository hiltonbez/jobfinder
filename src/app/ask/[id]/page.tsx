import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Foot, Top } from '@/components/top';
import { AskBox } from '@/components/ask';
import { Submit } from '@/components/client';
import { askDeleteAction, askSaveAction, askTailorAction } from '../../actions';
import { BriefForm } from '@/components/brief';
import { hh } from '@/lib/briefs';
import { q, one } from '@/lib/db';
import { signedIn } from '@/lib/session';
import type { AskPlan, AskResult } from '@/lib/types';

export const metadata: Metadata = { title: 'Your answer', robots: { index: false } };

export default async function Answer({ params }: { params: Promise<{ id: string }> }) {
  const u = await signedIn(), { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const a = await one('select * from asks where id=$1 and user_id=$2', [id, u.id]); if (!a) notFound();
  const plan = a.plan as AskPlan & { rule?: string }, results = a.results as AskResult[], tips = a.tips as string[];
  const brief = await one('select id, hour, daily, email from briefs where user_id=$1 and (id=$2 or lower(question)=lower($3))', [u.id, a.brief_id, a.question]);
  const mine = new Set((await q('select url from jobs where user_id=$1 and url = any($2::text[])', [u.id, results.map(r => r.url)])).map(r => r.url));
  return <><Top here="/ask" /><main className="wrap section stack-lg">
    <div className="stack"><p className="dim small"><Link href="/ask">← All questions</Link></p>
      <h1 style={{ fontSize: 'clamp(26px,4vw,38px)' }}>“{a.question}”</h1>
      {plan.understood && <p className="dim">I understood: {plan.understood}{plan.roles.length > 0 && <> Searched for <b>{plan.roles.join(', ')}</b>{plan.location ? <> near <b>{plan.location}</b></> : plan.mode === 'remote' ? ' (remote)' : ''}.</>}</p>}
      {plan.rule && <p><span className="chip">{plan.rule}</span></p>}</div>
    <section className="card stack fade" aria-label="Answer">
      <h2 style={{ fontSize: 20 }}>What I found</h2>
      {String(a.answer).split(/\n+/).map((t, i) => <p key={i}>{t}</p>)}
      {tips.length > 0 && <><h3 style={{ fontSize: 16 }}>Next steps</h3><ul className="stack" style={{ gap: 6, margin: 0 }}>{tips.map((t, i) => <li key={i}>{t}</li>)}</ul></>}
      {a.by === 'rules' && <p className="dim small">Answered with JobFinder’s built-in rules, not the AI.</p>}
    </section>
    <section className="card stack" id="save" aria-label="Save this search">
      <h2 style={{ fontSize: 20 }}>{brief ? 'Saved search' : 'Save this search?'}</h2>
      {brief ? <><p className="dim">{brief.daily ? <>Your morning brief goes to <b>{brief.email}</b> at <b>{hh(brief.hour)}</b> each day.</> : 'Saved, with no morning email.'} You can change it here or under <Link href="/profile#searches">Profile</Link>.</p>
        <BriefForm email={u.email} b={brief as any} /></>
        : <><p className="dim">I can run this search for you every morning and email you anything new. Would you like a morning brief?</p><BriefForm question={a.question} askId={a.id} email={u.email} where={plan.rule ? { mode: plan.mode, location: plan.mode === 'remote' ? '' : plan.location } : undefined} /></>}
    </section>
    {results.length > 0 && <section className="stack"><h2>Results ({results.length})</h2>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }} className="stack">{results.map((j, n) => <li key={j.url} className="card job fade">
        <span className={`score ${j.score >= 75 ? 'hi' : j.score >= 55 ? 'mid' : ''}`} title="How well this answers your question, out of 100">{j.score}</span>
        <div className="stack" style={{ gap: 4 }}>
          <h3><a href={j.url} target="_blank" rel="noopener noreferrer nofollow">{j.title}</a></h3>
          <p className="dim small">{[j.company, j.location, j.mode, j.posted && `posted ${j.posted}`, j.source].filter(Boolean).join(' · ')}</p>
          {j.why && <p className="small"><b>Why:</b> {j.why}</p>}
          {j.snippet && <p className="dim small" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{j.snippet}</p>}
        </div>
        <div className="acts row" style={{ justifyContent: 'flex-end' }}>
          <a className="btn small" href={j.url} target="_blank" rel="noopener noreferrer nofollow">Open ↗</a>
          <form action={askTailorAction}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="n" value={n} /><Submit className="btn line small" busy="…">Tailor my CV</Submit></form>
          {mine.has(j.url) ? <Link className="btn line small" href="/jobs?tab=saved">In my jobs ✓</Link>
            : <form action={askSaveAction}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="n" value={n} /><Submit className="btn line small" busy="…">Save to my jobs</Submit></form>}
        </div>
      </li>)}</ul></section>}
    <section className="stack"><h2>Search again</h2><AskBox examples={false} where={plan.rule ? { mode: plan.mode, location: plan.location } : undefined} /></section>
    <form action={askDeleteAction}><input type="hidden" name="id" value={a.id} /><Submit className="btn line small" busy="Deleting…">Delete this question</Submit></form>
    <p className="dim small">Always apply on the employer’s or job site’s own page. A real employer never asks you to pay for a job.</p>
  </main><Foot /></>;
}
