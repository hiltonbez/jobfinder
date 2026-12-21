import { Form, Submit } from './client';
import { WhatsAppCv } from './share';
import { emailCvAction } from '@/app/build/actions';
import { cvText } from '@/lib/cvtext';
import type { Extracted } from '@/lib/types';

/** Download, WhatsApp or email the CV: big buttons that work on a phone. */
export function CvSend({ cv, email }: { cv: Extracted; email: string }) {
  const file = `${(cv.name || 'my').replace(/[^\w ]+/g, '').trim().replace(/\s+/g, '-') || 'my'}-CV.docx`;
  return <div className="card stack share">
    <h2 style={{ fontSize: 20 }}>Send your CV</h2>
    <a className="btn" href="/api/cv" download>Download CV (Word file)</a>
    <WhatsAppCv text={cvText(cv)} file={file} />
    <details className="card soft"><summary><b>Email my CV</b> <span className="dim">to me, or straight to an employer</span></summary>
      <Form action={emailCvAction} className="stack">
        <label>Send to which email address?<input type="email" name="to" defaultValue={email} required maxLength={200} autoComplete="email" inputMode="email" /></label>
        <label>A short message for the employer <span className="dim">(optional)</span><textarea name="note" maxLength={1000} style={{ minHeight: 70 }} placeholder="e.g. I saw your advert for a cashier and I would like to apply." /></label>
        <Submit busy="Sending…">Send email with my CV</Submit>
      </Form>
    </details>
    <a className="btn line" href="/cv?print=1">Print or save as PDF</a>
  </div>;
}
