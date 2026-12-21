import type { Metadata } from 'next';
import { Foot, Top } from '@/components/top';
import { Form, Submit } from '@/components/client';
import { AtsSummary, CvPaper } from '@/components/views';
import { rewriteCvAction, reuploadAction } from '../actions';
import { ready } from '@/lib/session';
import Link from 'next/link';
import { CvSend } from '@/components/cvsend';

export const metadata: Metadata = { title: 'My ATS-ready CV', robots: { index: false } };
export default async function Cv({ searchParams }: { searchParams: Promise<{ print?: string }> }) {
  const { u, p } = await ready(), print = (await searchParams).print;
  if (!p.ats) return <><Top here="/cv" /><main className="wrap narrow section stack-lg">
    <div className="stack"><h1>My CV</h1><p className="note">You don’t have a CV yet. Answer 5 short questions and JobFinder writes one for you, ready to download, email or send on WhatsApp.</p></div>
    <Link className="btn" href="/build">Build my CV</Link>
  </main><Foot /></>;
  return <><Top here="/cv" /><main className="wrap narrow section stack-lg">
    <div className="stack noprint"><h1>My ATS-ready CV</h1><p className="note">Check every detail is true before you send it. To change anything, download the Word file and edit it.</p></div>
    {print && <p className="msg info noprint">Use your browser’s Print button and choose “Save as PDF”.<script dangerouslySetInnerHTML={{ __html: 'setTimeout(()=>print(),400)' }} /></p>}
    <div className="noprint"><CvSend cv={p.ats.cv} email={p.ats.cv.email || u.email} /></div>
    <div className="noprint"><AtsSummary a={p.ats} /></div>
    <CvPaper c={p.ats.cv} />
    <div className="row noprint">
      <Form action={rewriteCvAction}><Submit className="btn line" busy="Rewriting… about a minute">Rewrite it again</Submit></Form>
      <Link className="btn line" href="/build">Change it with the CV Builder</Link>
      <form action={reuploadAction}><Submit className="btn ghost">Upload a newer CV</Submit></form>
    </div>
  </main><Foot /></>;
}
