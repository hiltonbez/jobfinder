import type { Metadata } from 'next';
import { Foot, Top } from '@/components/top';
import { Form, Submit } from '@/components/client';
import { AtsSummary, CvPaper } from '@/components/views';
import { rewriteCvAction, reuploadAction } from '../actions';
import { ready } from '@/lib/session';

export const metadata: Metadata = { title: 'My ATS-ready CV', robots: { index: false } };
export default async function Cv({ searchParams }: { searchParams: Promise<{ print?: string }> }) {
  const { p } = await ready(), print = (await searchParams).print;
  if (!p.ats) return null;
  return <><Top here="/cv" /><main className="wrap narrow section stack-lg">
    <div className="stack noprint"><h1>My ATS-ready CV</h1><p className="note">Check every detail is true before you send it. To change anything, download the Word file and edit it.</p></div>
    {print && <p className="msg info noprint">Use your browser’s Print button and choose “Save as PDF”.<script dangerouslySetInnerHTML={{ __html: 'setTimeout(()=>print(),400)' }} /></p>}
    <div className="noprint"><AtsSummary a={p.ats} /></div>
    <CvPaper c={p.ats.cv} />
    <div className="row noprint">
      <Form action={rewriteCvAction}><Submit className="btn line" busy="Rewriting… about a minute">Rewrite it again</Submit></Form>
      <form action={reuploadAction}><Submit className="btn ghost">Upload a newer CV</Submit></form>
    </div>
  </main><Foot /></>;
}
