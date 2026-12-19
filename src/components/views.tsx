import Link from 'next/link';
import { Copy, Submit } from './client';
import { linkedinDoneAction } from '@/app/actions';
import { MODES, type Ats, type Extracted, type LinkedIn, type Wants } from '@/lib/types';

const TYPES = ['Full-time', 'Part-time', 'Contract', 'Temporary', 'Internship', 'Freelance'];
const LEVELS = ['Entry level', 'Junior', 'Mid-level', 'Mid-senior', 'Senior', 'Manager', 'Director or executive'];

export function WantsFields({ w, ex, showContact }: { w?: Partial<Wants>; ex: Extracted; showContact?: boolean }) {
  const roles = w?.roles?.join(', ') ?? (ex.headline ? ex.headline : '');
  return <>
    {showContact && <fieldset className="card soft stack" style={{ border: 0 }}>
      <legend className="sr">Your details</legend>
      <h3>We read this from your CV. Is it right?</h3>
      <div className="grid g2">
        <label>Full name<input type="text" name="ex_name" defaultValue={ex.name} maxLength={200} /></label>
        <label>Current title<input type="text" name="ex_headline" defaultValue={ex.headline} maxLength={200} /></label>
        <label>Email on your CV<input type="text" name="ex_email" defaultValue={ex.email} maxLength={200} /></label>
        <label>Phone<input type="text" name="ex_phone" defaultValue={ex.phone} maxLength={200} /></label>
      </div>
      {ex.experience.length > 0 && <p className="dim small">Found {ex.experience.length} job{ex.experience.length === 1 ? '' : 's'}{ex.years_experience ? `, about ${ex.years_experience} years of experience` : ''}{ex.education.length ? ` and ${ex.education.length} qualification${ex.education.length === 1 ? '' : 's'}` : ''}.</p>}
    </fieldset>}
    <label>What job titles are you looking for? <span className="dim">(up to 5, separated by commas)</span><input type="text" name="roles" defaultValue={roles} required placeholder="e.g. Bookkeeper, Accounts Assistant" /></label>
    <div className="grid g2">
      <label>Where do you live? <span className="dim">(town or city)</span><input type="text" name="location" defaultValue={w?.location ?? ex.location} placeholder="e.g. Durban" /></label>
      <label>Countries to search <span className="dim">(optional)</span><input type="text" name="countries" defaultValue={w?.countries ?? ''} placeholder="e.g. South Africa, United Kingdom" /></label>
    </div>
    <div><b>Where do you want to work?</b><div className="choice" role="radiogroup">
      {Object.entries(MODES).map(([k, t]) => <label key={k}><input type="radio" name="mode" value={k} defaultChecked={(w?.mode ?? 'any') === k} /><span>{t}</span></label>)}
    </div></div>
    <label className="check"><input type="checkbox" name="relocate" value="yes" defaultChecked={w?.relocate} /> <span>I am willing to move for the right job</span></label>
    <div><b>Type of work</b><div className="choice">
      {TYPES.map(t => <label key={t}><input type="checkbox" name="types" value={t} defaultChecked={(w?.types ?? ['Full-time']).includes(t)} /><span>{t}</span></label>)}
    </div></div>
    <div className="grid g2">
      <label>Level<select name="level" defaultValue={w?.level ?? ''}><option value="">Choose…</option>{LEVELS.map(l => <option key={l}>{l}</option>)}</select></label>
      <label>Salary you are looking for <span className="dim">(optional)</span><input type="text" name="salary" defaultValue={w?.salary ?? ''} placeholder="e.g. R25 000 a month" /></label>
      <label>When can you start?<input type="text" name="availability" defaultValue={w?.availability ?? ''} placeholder="e.g. Immediately, or 1 month notice" /></label>
      <label>Industries you like <span className="dim">(optional)</span><input type="text" name="industries" defaultValue={w?.industries ?? ''} placeholder="e.g. Banking, Retail" /></label>
    </div>
    <label>Your skills and expertise <span className="dim">(separated by commas; we added the ones from your CV)</span><textarea name="skills" defaultValue={(w?.skills ?? ex.skills).join(', ')} /></label>
    <label>What is your dream job? <span className="dim">(optional)</span><textarea name="dream" defaultValue={w?.dream ?? ''} style={{ minHeight: 70 }} placeholder="Tell us in a sentence or two" /></label>
    <label>Anything you will not accept? <span className="dim">(optional)</span><input type="text" name="dealbreakers" defaultValue={w?.dealbreakers ?? ''} placeholder="e.g. Night shifts, commission only, more than 1 hour travel" /></label>
    <label>Anything else we should know? <span className="dim">(optional)</span><textarea name="other" defaultValue={w?.other ?? ''} style={{ minHeight: 70 }} placeholder="e.g. a career change, a gap in your CV, a disability you want employers to accommodate" /></label>
  </>;
}

export function CvPaper({ c }: { c: Extracted }) {
  return <article className="cvpaper" aria-label="Your new CV">
    <h3 style={{ fontSize: 24 }}>{c.name || 'Your name'}</h3>
    {c.headline && <p style={{ color: 'var(--teal)', fontWeight: 600 }}>{c.headline}</p>}
    <p className="dim small">{[c.location, c.phone, c.email, c.linkedin].filter(Boolean).join('  |  ')}</p>
    {c.summary && <><h4>Professional summary</h4><p>{c.summary}</p></>}
    {c.skills.length > 0 && <><h4>Core skills</h4><p>{c.skills.join(' • ')}</p></>}
    {c.experience.length > 0 && <><h4>Work experience</h4>{c.experience.map((j, i) => <div key={i} style={{ marginTop: 10 }}>
      <p><b>{j.title}</b>{j.company && `, ${j.company}`}</p><p className="dim small">{[j.location, [j.start, j.end].filter(Boolean).join(' – ')].filter(Boolean).join('  |  ')}</p>
      <ul>{j.bullets.map((b, k) => <li key={k}>{b}</li>)}</ul></div>)}</>}
    {c.education.length > 0 && <><h4>Education</h4>{c.education.map((e, i) => <p key={i}>{[e.qualification, e.institution, e.year].filter(Boolean).join(', ')}</p>)}</>}
    {c.certifications.length > 0 && <><h4>Certifications</h4><ul>{c.certifications.map((x, i) => <li key={i}>{x}</li>)}</ul></>}
    {c.languages.length > 0 && <><h4>Languages</h4><p>{c.languages.join(', ')}</p></>}
  </article>;
}

export function AtsSummary({ a }: { a: Ats & { by?: string } }) {
  return <div className="card stack">
    <div className="row between"><h3>ATS readiness</h3>{a.by === 'rules' && <span className="chip">Built-in rules</span>}</div>
    <div className="row"><span className="score">{a.score_before}</span><span className="dim">→</span><span className="score hi">{a.score_after}</span><span className="dim small">before and after</span></div>
    <div className="bar" aria-hidden="true"><i style={{ width: `${a.score_after}%` }} /></div>
    <div className="grid g2">
      <div className="stack"><b>What was holding it back</b><ul className="dim small" style={{ paddingLeft: 18, margin: 0 }}>{a.issues.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
      <div className="stack"><b>What we changed</b><ul className="dim small" style={{ paddingLeft: 18, margin: 0 }}>{a.changes.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
    </div>
    {a.keywords.length > 0 && <div className="stack"><b>Keywords for your target roles</b><div className="chips">{a.keywords.map(k => <span key={k} className="chip">{k}</span>)}</div></div>}
    <div className="row noprint"><a className="btn" href="/api/cv" download>Download CV (Word)</a><a className="btn line" href="/cv?print=1">Print or save as PDF</a></div>
  </div>;
}

const EDIT = 'https://www.linkedin.com/in/me/';
export function LinkedInReview({ r, done }: { r: LinkedIn & { by?: string }; done: number[] }) {
  const order = { high: 0, medium: 1, low: 2 } as const;
  const items = r.items.map((x, i) => ({ ...x, i })).sort((a, b) => order[a.priority] - order[b.priority]);
  return <div className="stack-lg">
    <div className="card stack">
      <div className="row between"><h3>LinkedIn profile strength</h3>{r.by === 'rules' && <span className="chip">Built-in rules</span>}</div>
      <div className="row"><span className={`score ${r.score >= 70 ? 'hi' : 'mid'}`}>{r.score}</span><p className="dim" style={{ flex: 1 }}>{r.summary}</p></div>
      <p className="small dim">{done.length} of {r.items.length} changes done</p>
      <div className="bar" aria-hidden="true"><i style={{ width: `${Math.round(done.length / Math.max(1, r.items.length) * 100)}%` }} /></div>
    </div>
    <details className="card soft"><summary><b>Why doesn’t JobFinder change LinkedIn for me?</b></summary>
      <p className="dim small" style={{ marginTop: 8 }}>LinkedIn does not let other apps edit your profile, and signing in to LinkedIn on your behalf breaks its rules and can get your account restricted. So we do the writing and you do the pasting: press <b>Copy</b>, then <b>Open LinkedIn</b>, click the pencil next to that section and paste. Each change takes under a minute.</p></details>
    {items.map(x => <div key={x.i} className="card stack" style={done.includes(x.i) ? { opacity: .6 } : undefined}>
      <div className="row between"><h3>{x.section}</h3><span className="chip">{x.priority === 'high' ? 'Do first' : x.priority === 'medium' ? 'Important' : 'Nice to have'}</span></div>
      <p className="small dim"><b>Now:</b> {x.current}</p>
      <div className="card soft" style={{ whiteSpace: 'pre-wrap' }}>{x.suggested}</div>
      <p className="small dim">{x.why}</p>
      <div className="row"><Copy text={x.suggested} /><a className="btn line small" href={EDIT} target="_blank" rel="noopener noreferrer">Open LinkedIn ↗</a>
        <form action={linkedinDoneAction}><input type="hidden" name="i" value={x.i} /><Submit className="btn ghost small" busy="…">{done.includes(x.i) ? 'Mark as not done' : 'Mark as done ✓'}</Submit></form></div>
    </div>)}
  </div>;
}
