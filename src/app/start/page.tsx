import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Foot, Top } from '@/components/top';
import { Form, Submit } from '@/components/client';
import { AtsSummary, CvPaper, LinkedInReview, WantsFields } from '@/components/views';
import { finishAction, linkedinAction, reuploadAction, uploadAction, wantsAction } from '../actions';
import { profileOf, signedIn } from '@/lib/session';
import { aiOn } from '@/lib/ai';
import { emptyExtracted } from '@/lib/types';

export const metadata: Metadata = { title: 'Set up your job search', robots: { index: false } };
const NAMES = ['Your CV', 'What you want', 'New CV', 'LinkedIn', 'Jobs'];

export default async function Start() {
  const u = await signedIn(), p = await profileOf(u.id);
  if (!p) redirect('/signin');
  if (p.step >= 5) redirect('/jobs');
  const step = p.step as number, ex = { ...emptyExtracted(), ...(p.extracted ?? {}) };
  return <><Top here="/start" /><main className="wrap narrow section stack-lg">
    <div className="stack">
      <p className="dim small">Step {step} of 5 · {NAMES[step - 1]}</p>
      <div className="steps" aria-hidden="true">{NAMES.map((n, i) => <i key={n} className={i < step ? 'on' : ''} />)}</div>
    </div>

    {step === 1 && <div className="stack-lg fade">
      <div className="stack"><h1>Hi {u.name || 'there'}, let’s find you work</h1></div>
      <div className="card stack" style={{ borderColor: 'var(--teal)' }}>
        <h2>No CV? Start here</h2>
        <p className="dim">Answer 5 short questions on your phone and we write a CV for you. Then search for jobs. Work experience is optional.</p>
        <Link className="btn" href="/build">Build my CV</Link>
      </div>
      <p className="note">Already have a CV? Upload it with your LinkedIn profile below. JobFinder reads them, so you don’t have to type it all again.</p>
      <Form action={uploadAction} className="stack-lg">
        <div className="card stack">
          <h2>1. Your CV</h2>
          <label>Upload your CV <span className="dim">(PDF, Word .docx or text, up to 5 MB)</span><input type="file" name="cv" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" /></label>
          {p.cv_name && <p className="small dim">We already have <b>{p.cv_name}</b>. Upload a new file only if you want to replace it.</p>}
          {u.is_admin && <p className="small"><a href="/demo/sample-cv.txt" download>Download a sample CV</a> to try the upload.</p>}
        </div>
        <div className="card stack">
          <h2>2. Your LinkedIn profile</h2>
          <label>Your LinkedIn profile link <span className="dim">(optional)</span><input type="url" name="linkedin_url" defaultValue={p.linkedin_url} placeholder="https://www.linkedin.com/in/your-name" /></label>
          <details className="card soft"><summary><b>Let JobFinder read your LinkedIn profile</b> <span className="dim">(recommended, 30 seconds)</span></summary>
            <div className="stack" style={{ marginTop: 12 }}>
              <div className="small dim stack" style={{ gap: 4 }}><p style={{ margin: 0 }}>LinkedIn does not let other apps read profiles directly, so save yours as a PDF and upload it here. On a computer:</p>
                <ol style={{ margin: 0, paddingLeft: 20 }}>
                  <li>Open LinkedIn and click <b>Me</b> (your photo, top right), then <b>View Profile</b>.</li>
                  <li>Under your name and headline, find the row of buttons: <b>Open to</b>, <b>Add section</b>, <b>Resources</b>. Click <b>Resources</b>. (Not the <b>More</b> menu at the top of the page.)</li>
                  <li>Click <b>Save to PDF</b>. LinkedIn downloads a file called <b>Profile.pdf</b> to your Downloads folder.</li>
                  <li>Upload that file below.</li>
                </ol>
                <p style={{ margin: 0 }}>On the phone app there is no Save to PDF, so use a computer, or paste your text below instead.</p></div>
              <label>LinkedIn PDF<input type="file" name="linkedin_pdf" accept=".pdf,application/pdf" /></label>
              <label>Or paste your headline, About and experience text<textarea name="linkedin_text" maxLength={30000} placeholder="Paste from your LinkedIn profile" /></label>
            </div>
          </details>
        </div>
        <div className="card stack">
          <label className="check"><input type="checkbox" name="consent" value="yes" required defaultChecked={!!u.ai_ok_at} /> <span>I give JobFinder permission to read my CV and LinkedIn profile and to use AI to improve them and find jobs for me. My file is not kept; I can delete my data at any time.</span></label>
          {!aiOn() && <p className="msg info small">The AI is being connected. Until then JobFinder uses its built-in rules, and you can rerun each step later.</p>}
          <div><Submit busy="Reading your CV… this can take 30 seconds">Read my CV and continue</Submit></div>
        </div>
      </Form>
    </div>}

    {step === 2 && <div className="stack-lg fade">
      <div className="stack"><h1>What work are you looking for?</h1><p className="note">These answers decide which jobs we look for and how we write your CV. Take your time; you can change them later.</p></div>
      <Form action={wantsAction} className="stack-lg">
        <WantsFields w={p.wants ?? undefined} ex={ex} showContact />
        <div><Submit busy="Writing your ATS-ready CV… about a minute">Save and write my new CV</Submit></div>
      </Form>
      <form action={reuploadAction}><Submit className="btn ghost small">← Upload a different CV</Submit></form>
    </div>}

    {step === 3 && p.ats && <div className="stack-lg fade">
      <div className="stack"><h1>Your new ATS-ready CV</h1><p className="note">Read it through and check every detail is true. Download it as a Word file to edit or send.</p></div>
      <AtsSummary a={p.ats} />
      <CvPaper c={p.ats.cv} />
      <Form action={linkedinAction}><div><Submit busy="Reviewing your LinkedIn profile…">Looks good: review my LinkedIn next</Submit></div></Form>
    </div>}

    {step === 4 && p.linkedin && <div className="stack-lg fade">
      <div className="stack"><h1>Your LinkedIn to-do list</h1><p className="note">Recruiters search LinkedIn every day. These changes help them find you. Do them now or later; they stay under the LinkedIn tab.</p></div>
      <LinkedInReview r={p.linkedin} done={p.linkedin_done ?? []} />
      <form action={finishAction}><Submit busy="Searching the web for jobs… up to a minute">Find jobs for me</Submit></form>
    </div>}
  </main><Foot /></>;
}
