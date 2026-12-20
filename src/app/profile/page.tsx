import type { Metadata } from 'next';
import { Foot, Top } from '@/components/top';
import { Form, Submit } from '@/components/client';
import { WantsFields } from '@/components/views';
import { briefDeleteAction, briefRunAction, reuploadAction, wantsAction } from '../actions';
import Link from 'next/link';
import { BriefForm } from '@/components/brief';
import { q } from '@/lib/db';
import { ready } from '@/lib/session';
import { emptyExtracted } from '@/lib/types';

export const metadata: Metadata = { title: 'My job search profile', robots: { index: false } };
export default async function Profile({ searchParams }: { searchParams: Promise<{ busy?: string }> }) {
  const { u, p } = await ready(), busy = (await searchParams).busy;
  const briefs = await q('select * from briefs where user_id=$1 order by created_at', [u.id]);
  return <><Top here="/profile" /><main className="wrap narrow section stack-lg">
    <div className="stack"><h1>My job search</h1><p className="note">Change what you are looking for. Your next search uses these answers.</p></div>
    <Form action={wantsAction} className="stack-lg"><WantsFields w={p.wants} ex={{ ...emptyExtracted(), ...p.extracted }} /><div><Submit busy="Saving…">Save</Submit></div></Form>
    <section className="stack" id="searches"><h2>Saved searches and morning briefs</h2>
      {busy && <p className="msg bad">You have run 15 searches this hour. Please try again a bit later.</p>}
      {!briefs.length && <p className="dim">None yet. Ask a question under <Link href="/ask">Ask AI</Link>, then press “Save search”. Or add one here.</p>}
      {briefs.map(b => <div key={b.id} className="card stack">
        <div className="row between" style={{ alignItems: 'flex-start' }}><div className="stack" style={{ gap: 2 }}><b style={{ display: "block" }}>“{b.question}”</b>
          <span className="dim small" style={{ display: "block" }}>{b.last_sent_at ? `Last emailed ${new Date(b.last_sent_at).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Johannesburg' })}` : 'Not emailed yet'}{b.last_ask_id && <> · <Link href={`/ask/${b.last_ask_id}`}>latest results</Link></>}</span></div>
          <div className="row"><form action={briefRunAction}><input type="hidden" name="id" value={b.id} /><Submit className="btn line small" busy="Searching…">Run now</Submit></form>
            <form action={briefDeleteAction}><input type="hidden" name="id" value={b.id} /><Submit className="btn line small" busy="…">Delete</Submit></form></div></div>
        <BriefForm email={u.email} b={b as any} />
      </div>)}
      {briefs.length < 10 && <details className="card"><summary><b>Add a saved search</b></summary><div className="stack" style={{ marginTop: 12 }}>
        <BriefNew email={u.email} /></div></details>}
    </section>
    <div className="card stack"><h2>CV and LinkedIn</h2><p className="dim">Got a newer CV or updated LinkedIn? Upload them and we will read them again.</p><form action={reuploadAction}><Submit className="btn line">Upload a new CV or LinkedIn PDF</Submit></form></div>
  </main><Foot /></>;
}

function BriefNew({ email }: { email: string }) {
  return <><p className="dim small" style={{ margin: 0 }}>Say what you are looking for in your own words, for example “handyman work near Fourways”.</p><BriefForm email={email} /></>;
}
