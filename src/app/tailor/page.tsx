import type { Metadata } from 'next';
import Link from 'next/link';
import { Foot, Top } from '@/components/top';
import { Form, Submit } from '@/components/client';
import { tailorStartAction } from '../actions';
import { q, one } from '@/lib/db';
import { ready } from '@/lib/session';
import { Allowance } from '@/components/allowance';

export const metadata: Metadata = { title: 'Tailor my CV to a job', robots: { index: false } };

export default async function Tailor({ searchParams }: { searchParams: Promise<{ job?: string }> }) {
  const { u } = await ready(), jobId = (await searchParams).job;
  const job = jobId && /^[0-9a-f-]{36}$/i.test(jobId) ? await one('select id, title, company, url from jobs where id=$1 and user_id=$2', [jobId, u.id]) : null;
  const past = await q('select id, title, company, review, cv is not null as done, created_at from tailored where user_id=$1 order by created_at desc limit 50', [u.id]);
  return <><Top here="/tailor" /><main className="wrap narrow section stack-lg">
    <div className="stack"><h1>Tailor my CV to a job</h1>
      <p className="note">Give us the job advert you are applying for. JobFinder compares it with your CV and LinkedIn, shows what matches and what is missing, and suggests changes. You choose which changes to make, then download a CV for that job.</p></div>
    <Allowance userId={u.id} brief />
    <Form action={tailorStartAction} className="card stack">
      {job && <><input type="hidden" name="job" value={job.id} /><p className="msg info small">Tailoring for <b>{job.title}</b>{job.company && <> at {job.company}</>}. We will read the advert from its link. If the site blocks us, paste the advert text below.</p></>}
      <label>Link to the job advert<input type="url" name="jd_url" defaultValue={job?.url ?? ''} placeholder="https://…" inputMode="url" /></label>
      <label>Or paste the job description<textarea name="jd_text" placeholder="Paste the whole advert: the job title, duties and requirements." style={{ minHeight: 180 }} maxLength={40000} /></label>
      <label>Or upload it <span className="dim">(PDF, Word or text, up to 5 MB)</span><input type="file" name="jd_file" accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" /></label>
      <p className="dim small">Pasted text works best. Many job sites (LinkedIn included) need a login, so we cannot always read the link.</p>
      <div className="row"><Submit busy="Comparing with your CV… about a minute">Compare with my CV</Submit></div>
    </Form>
    {past.length > 0 && <section className="stack"><h2>Jobs you have tailored for</h2>
      <ul className="stack" style={{ listStyle: 'none', padding: 0, margin: 0 }}>{past.map(t => <li key={t.id} className="card job">
        <span className={`score ${t.review.match_before >= 75 ? 'hi' : t.review.match_before >= 55 ? 'mid' : ''}`} title="How well your CV matched the advert, out of 100">{t.review.match_before}</span>
        <div className="stack" style={{ gap: 4 }}><h3><Link href={`/tailor/${t.id}`}>{t.title || 'Job advert'}</Link></h3>
          <p className="dim small">{[t.company, new Date(t.created_at).toLocaleDateString('en-ZA', { dateStyle: 'medium', timeZone: 'Africa/Johannesburg' }), t.done ? 'CV ready' : 'Waiting for your approval'].filter(Boolean).join(' · ')}</p></div>
        <div className="acts row" style={{ justifyContent: 'flex-end' }}><Link className="btn line small" href={`/tailor/${t.id}`}>{t.done ? 'Open' : 'Review changes'}</Link>{t.done && <a className="btn small" href={`/api/cv?t=${t.id}`} download>Download</a>}</div>
      </li>)}</ul></section>}
  </main><Foot /></>;
}
