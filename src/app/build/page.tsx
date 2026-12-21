import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Foot, Top } from '@/components/top';
import { Form, Submit } from '@/components/client';
import { WhereFields } from '@/components/ask';
import { CvSend } from '@/components/cvsend';
import { CvPaper } from '@/components/views';
import { buildContactAction, buildJobAction, buildJobDeleteAction, buildQualAction, buildSkillsAction, buildWorkAction } from './actions';
import { profileOf, signedIn } from '@/lib/session';
import { emptyExtracted, type Extracted } from '@/lib/types';

export const metadata: Metadata = { title: 'CV Builder', robots: { index: false } };

const SKILLS = ['Customer service', 'Cleaning', 'Cooking', 'Cash handling', 'Sales', 'Driving', 'Security', 'Gardening', 'Childcare', 'Caring for older people',
  'Building and repairs', 'Painting', 'Plumbing', 'Electrical work', 'Welding', 'Forklift', 'Warehouse and packing', 'Stock taking', 'Computer basics (email, Word)',
  'Data capturing', 'Admin and filing', 'Reception and phones', 'Hairdressing', 'Sewing', 'Farm work', 'Working in a team', 'Reliable and on time'];
const LANGS = ['English', 'isiZulu', 'isiXhosa', 'Afrikaans', 'Sesotho', 'Setswana', 'Sepedi', 'Xitsonga', 'siSwati', 'Tshivenda', 'isiNdebele'];
const SCHOOL = ['No formal schooling', 'Grade 7 or lower', 'Grade 8 or 9', 'Grade 10', 'Grade 11', 'Matric (Grade 12)', 'TVET / N-certificate', 'Certificate', 'Diploma', 'Degree', 'Postgraduate degree'];
const LICENCE = ['Learner’s licence', 'Code 8 (B): cars', 'Code 10 (C1): trucks', 'Code 14 (EC): heavy trucks', 'Code A: motorbikes'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const YEARS = Array.from({ length: 50 }, (_, i) => String(new Date().getFullYear() - i));
const TITLES = ['What work do you want?', 'Your skills', 'Your schooling and courses', 'Your work experience', 'Your contact details'];

const Ticks = ({ name, items, on }: { name: string; items: string[]; on: string[] }) => <div className="choice ticks">
  {items.map(t => <label key={t}><input type="checkbox" name={name} value={t} defaultChecked={on.includes(t)} /><span>{t}</span></label>)}</div>;
const Back = ({ to }: { to: number }) => <Link className="btn ghost" href={`/build?s=${to}`}>← Back</Link>;

export default async function Build({ searchParams }: { searchParams: Promise<{ s?: string; added?: string }> }) {
  const u = await signedIn(), p = await profileOf(u.id), sp = await searchParams;
  const ex: Extracted = { ...emptyExtracted(), ...(p?.extracted ?? {}) }, w = p?.wants ?? {};
  const step = Math.min(6, Math.max(1, Number(sp.s) || 1));
  if (step === 6 && !p?.ats) redirect('/build?s=5');
  const more = ex.skills.filter(x => !SKILLS.includes(x)), moreLangs = ex.languages.filter(x => !LANGS.includes(x));
  const lic = ex.certifications.find(x => x.startsWith('Driver’s licence: '))?.replace('Driver’s licence: ', '') ?? '';
  const ask = `/ask?new=1&q=${encodeURIComponent(`${(w.roles ?? []).slice(0, 2).join(' or ')} jobs`)}&mode=${w.mode ?? ''}&loc=${encodeURIComponent(w.location ?? '')}`;
  return <><Top here="/build" /><main className="wrap section stack-lg builder">
    {step <= 5 && <div className="stack" style={{ gap: 8 }}>
      <p className="qn">CV BUILDER · QUESTION {step} OF 5</p>
      <div className="steps" aria-hidden="true">{TITLES.map((n, i) => <i key={n} className={i < step ? 'on' : ''} />)}</div>
      <h1>{TITLES[step - 1]}</h1>
    </div>}

    {step === 1 && <Form action={buildWorkAction} className="stack-lg">
      <p className="note">No CV? No problem. Answer 5 short questions and we write a CV for you. You can skip anything you don’t have.</p>
      <label>What job or work are you looking for? <span className="dim">(you can type more than one, with commas)</span>
        <input type="text" name="roles" required maxLength={300} defaultValue={(w.roles ?? []).join(', ')} placeholder="e.g. Cleaner, Shop assistant, Driver" /></label>
      <WhereFields w={{ mode: w.mode, location: w.location }} />
      <Submit busy="Saving…">Next →</Submit>
    </Form>}

    {step === 2 && <Form action={buildSkillsAction} className="stack-lg">
      <p className="note">Tick what you can do. Skip it if you are not sure.</p>
      <Ticks name="skill" items={SKILLS} on={ex.skills} />
      <label>Other skills <span className="dim">(optional, with commas)</span><input type="text" name="more" maxLength={1000} defaultValue={more.join(', ')} placeholder="e.g. Tiling, Barista, Excel" /></label>
      <div className="stack" style={{ gap: 6 }}><b>Languages you speak</b><Ticks name="lang" items={LANGS} on={ex.languages} /></div>
      <label>Other languages <span className="dim">(optional)</span><input type="text" name="langs" maxLength={300} defaultValue={moreLangs.join(', ')} /></label>
      <div className="row"><Back to={1} /><Submit busy="Saving…">Next →</Submit></div>
    </Form>}

    {step === 3 && <Form action={buildQualAction} className="stack-lg">
      <p className="note">All optional. Press Next to skip.</p>
      <label>Highest school grade or qualification<select name="school" defaultValue={ex.education[0]?.qualification ?? ''}><option value="">Choose (optional)</option>{SCHOOL.map(x => <option key={x}>{x}</option>)}</select></label>
      <label>Name of the school or college <span className="dim">(optional)</span><input type="text" name="school_name" maxLength={120} defaultValue={ex.education[0]?.institution ?? ''} /></label>
      <label>Year you finished <span className="dim">(optional)</span><select name="school_year" defaultValue={ex.education[0]?.year ?? ''}><option value="">Choose</option>{YEARS.map(y => <option key={y}>{y}</option>)}</select></label>
      <label>Courses and certificates <span className="dim">(optional, one per line)</span><textarea name="courses" maxLength={1500} style={{ minHeight: 80 }} defaultValue={ex.certifications.filter(x => !x.startsWith('Driver’s licence')).join('\n')} placeholder="e.g. First Aid Level 1, Security Grade C" /></label>
      <label>Driver’s licence<select name="licence" defaultValue={lic}><option value="">None</option>{LICENCE.map(x => <option key={x}>{x}</option>)}</select></label>
      <div className="row"><Back to={2} /><Submit busy="Saving…">Next →</Submit></div>
    </Form>}

    {step === 4 && <div className="stack-lg">
      <p className="note">Add your last job, or more if you like (up to 5). Include piece jobs, family business or volunteer work. No work experience yet? Just press <b>Skip</b>.</p>
      {sp.added && <p className="msg good">Job added. Add another one, or press Next.</p>}
      {ex.experience.length > 0 && <ul className="stack" style={{ listStyle: 'none', padding: 0, margin: 0 }}>{ex.experience.map((j, i) => <li key={i} className="card jobrow">
        <div><b>{j.title}</b>{j.company && <>, {j.company}</>}<br /><span className="dim small">{[j.start, j.end].filter(Boolean).join(' – ')}</span></div>
        <form action={buildJobDeleteAction}><input type="hidden" name="i" value={i} /><Submit className="btn line small" busy="…">Remove</Submit></form></li>)}</ul>}
      <Form action={buildJobAction} className="stack-lg">
        {ex.experience.length < 5 && <div className="card stack">
          <h2 style={{ fontSize: 18 }}>{ex.experience.length ? 'Add another job' : 'Your last job'}</h2>
          <label>Job title<input type="text" name="title" maxLength={120} placeholder="e.g. Cashier" /></label>
          <label>Employer or company <span className="dim">(optional)</span><input type="text" name="company" maxLength={120} placeholder="e.g. Shoprite Soweto" /></label>
          <div className="grid g2">
            <label>Started (month)<select name="sm" defaultValue=""><option value="">Month</option>{MONTHS.map(m => <option key={m}>{m}</option>)}</select></label>
            <label>Started (year)<select name="sy" defaultValue=""><option value="">Year</option>{YEARS.map(y => <option key={y}>{y}</option>)}</select></label>
            <label>Ended (month)<select name="em" defaultValue=""><option value="">Month</option>{MONTHS.map(m => <option key={m}>{m}</option>)}</select></label>
            <label>Ended (year)<select name="ey" defaultValue=""><option value="">Year</option>{YEARS.map(y => <option key={y}>{y}</option>)}</select></label>
          </div>
          <label className="check"><input type="checkbox" name="current" value="yes" /> <span>I still work here</span></label>
          <label>What did you do there? <span className="dim">(optional, a few words is fine)</span><textarea name="duties" maxLength={1500} style={{ minHeight: 80 }} placeholder="e.g. Served customers, counted cash at the end of the day, packed shelves" /></label>
          <Submit className="btn line" name="go" value="add" busy="Saving…">+ Save and add another job</Submit>
        </div>}
        <div className="row"><Back to={3} /><Submit name="go" value="next" busy="Saving…">Next →</Submit></div>
        {!ex.experience.length && <Submit className="btn ghost" name="go" value="skip" busy="…">Skip: I have no work experience yet</Submit>}
      </Form>
    </div>}

    {step === 5 && <Form action={buildContactAction} className="stack-lg">
      <p className="note">So employers can reach you. Then we write your CV.</p>
      <label>Full name<input type="text" name="name" required maxLength={120} autoComplete="name" defaultValue={ex.name || u.name} /></label>
      <label>Cellphone number <span className="dim">(WhatsApp if you have it)</span><input type="tel" name="phone" maxLength={40} autoComplete="tel" inputMode="tel" defaultValue={ex.phone} placeholder="e.g. 072 123 4567" /></label>
      <label>Email address <span className="dim">(optional)</span><input type="email" name="email" maxLength={200} autoComplete="email" inputMode="email" defaultValue={ex.email || u.email} /></label>
      <label>Where do you live? <span className="dim">(town or suburb)</span><input type="text" name="area" maxLength={120} autoComplete="address-level2" defaultValue={ex.location} placeholder="e.g. Soweto, Johannesburg" /></label>
      <label className="check"><input type="checkbox" name="consent" value="yes" required defaultChecked={!!u.ai_ok_at} /> <span>JobFinder may use AI with my answers to write my CV and find jobs for me.</span></label>
      <div className="row"><Back to={4} /><Submit busy="Writing your CV… up to a minute">Write my CV</Submit></div>
    </Form>}

    {step === 6 && p?.ats && <div className="stack-lg fade">
      <div className="stack"><h1>Your CV is ready</h1><p className="note">Check that everything is right. Then send it, and let’s find you work.</p></div>
      <a className="btn" href={ask}>Find jobs now →</a>
      <CvSend cv={p.ats.cv} email={ex.email || u.email} />
      <CvPaper c={p.ats.cv} />
      <div className="stack"><Link className="btn line" href="/build?s=1">Change my answers</Link></div>
    </div>}
  </main><Foot /></>;
}
