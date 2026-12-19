import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Foot, Top } from '@/components/top';
import { Copy, Form, Submit } from '@/components/client';
import { CvPaper } from '@/components/views';
import { tailorApplyAction, tailorDeleteAction } from '../../actions';
import { one } from '@/lib/db';
import { ready } from '@/lib/session';
import type { Extracted, JobFit, Suggestion } from '@/lib/types';

export const metadata: Metadata = { title: 'Tailored CV', robots: { index: false } };

function label(s: Suggestion, base: Extracted) {
  if (s.section === 'headline') return 'Headline';
  if (s.section === 'summary') return 'Professional summary';
  if (s.section === 'skills') return 'Skills to put first';
  if (s.section === 'other') return 'Advice';
  const j = base.experience[s.job]; return j ? `${s.current ? 'Bullet' : 'New bullet'}: ${j.title}${j.company ? `, ${j.company}` : ''}` : 'Experience';
}

export default async function Tailored({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ print?: string }> }) {
  const { u } = await ready(), { id } = await params, print = (await searchParams).print;
  const t = /^[0-9a-f-]{36}$/i.test(id) ? await one('select * from tailored where id=$1 and user_id=$2', [id, u.id]) : null;
  if (!t) notFound();
  const r = t.review as JobFit & { by?: string }, base = t.base as Extracted, cv = t.cv as Extracted | null;
  const approved: number[] = t.approved ?? [], edits = r.suggestions.map((s, i) => ({ s, i })).filter(x => x.s.section !== 'other'), advice = r.suggestions.filter(s => s.section === 'other');
  const role = [r.title || 'this job', r.company].filter(Boolean).join(' at ');
  return <><Top here="/tailor" /><main className="wrap narrow section stack-lg">
    <div className="stack noprint"><p className="small"><Link href="/tailor">← All tailored CVs</Link></p><h1>Your CV for {role}</h1>
      {t.url && <p className="dim small"><a href={t.url} target="_blank" rel="noopener noreferrer nofollow">Open the advert ↗</a></p>}</div>
    {print && <p className="msg info noprint">Use your browser’s Print button and choose “Save as PDF”.<script dangerouslySetInnerHTML={{ __html: 'setTimeout(()=>print(),400)' }} /></p>}

    <div className="card stack noprint">
      <div className="row between"><h3>How well you match this advert</h3>{r.by === 'rules' && <span className="chip">Built-in rules</span>}</div>
      <div className="row"><span className="score">{r.match_before}</span><span className="dim">→</span><span className="score hi">{r.match_after}</span><span className="dim small">now, and with every change below</span></div>
      <div className="bar" aria-hidden="true"><i style={{ width: `${r.match_after}%` }} /></div>
      <p className="dim">{r.summary}</p>
      <div className="grid g2">
        {r.matched.length > 0 && <div className="stack"><b>What you already show</b><div className="chips">{r.matched.map(k => <span key={k} className="chip">✓ {k}</span>)}</div></div>}
        {r.missing.length > 0 && <div className="stack"><b>What the advert asks for that we could not find</b><div className="chips">{r.missing.map(k => <span key={k} className="chip">{k}</span>)}</div>
          <p className="dim small">We never add these for you. If you do have them, add them under Profile or in the Word file.</p></div>}
      </div>
    </div>

    {cv && <section className="stack-lg">
      <div className="card stack noprint"><h3>Your tailored CV is ready</h3>
        <p className="dim small">Made with {approved.length} of the changes below. Read it through and check every detail is true before you send it.</p>
        <div className="row"><a className="btn" href={`/api/cv?t=${t.id}`} download>Download CV (Word)</a><a className="btn line" href={`/tailor/${t.id}?print=1`}>Print or save as PDF</a>{t.url && <a className="btn ghost" href={t.url} target="_blank" rel="noopener noreferrer nofollow">Apply for the job ↗</a>}</div>
      </div>
      <CvPaper c={cv} />
    </section>}

    <Form action={tailorApplyAction} className="stack-lg noprint">
      <input type="hidden" name="id" value={t.id} />
      <div className="stack"><h2>{cv ? 'Change which suggestions to use' : 'Suggested changes'}</h2>
        <p className="note">Tick the changes you want. Untick anything that is not true or that you do not like. Nothing changes until you press the button.</p></div>
      {!edits.length && <p className="msg info">No text changes suggested for this advert. Your current CV already fits it well.</p>}
      {edits.map(({ s, i }) => <label key={i} className="card stack" style={{ cursor: 'pointer' }}>
        <span className="row between"><span className="check" style={{ alignItems: 'center' }}><input type="checkbox" name="ok" value={i} defaultChecked={cv ? approved.includes(i) : true} /> <b>{label(s, base)}</b></span></span>
        {s.current && s.current !== 'None' && <span className="small dim"><b>Now:</b> {s.current}</span>}
        <span className="card soft" style={{ whiteSpace: 'pre-wrap', display: 'block' }}><b className="small">{s.current ? 'Change to:' : 'Add:'}</b> {s.suggested}</span>
        <span className="small dim">{s.why}</span>
      </label>)}
      {edits.length > 0 && <div className="row"><Submit busy="Updating your CV…">{cv ? 'Update my CV with these changes' : 'Make these changes to my CV'}</Submit></div>}
    </Form>

    {(advice.length > 0 || r.linkedin.length > 0) && <div className="grid g2 noprint">
      {advice.length > 0 && <div className="card soft stack"><h3>Advice for this application</h3><ul className="small" style={{ paddingLeft: 18, margin: 0 }}>{advice.map((a, i) => <li key={i}>{a.suggested}</li>)}</ul></div>}
      {r.linkedin.length > 0 && <div className="card soft stack"><h3>Match your LinkedIn to this job</h3><ul className="small" style={{ paddingLeft: 18, margin: 0 }}>{r.linkedin.map((a, i) => <li key={i}>{a}</li>)}</ul>
        <div className="row"><Copy text={r.linkedin.join('\n')} label="Copy tips" /><a className="btn line small" href="https://www.linkedin.com/in/me/" target="_blank" rel="noopener noreferrer">Open LinkedIn ↗</a></div></div>}
    </div>}

    <form action={tailorDeleteAction} className="noprint"><input type="hidden" name="id" value={t.id} /><Submit className="btn ghost small" busy="Deleting…">Delete this tailored CV</Submit></form>
  </main><Foot /></>;
}
