import type { Metadata } from 'next';
import { Foot, Top } from '@/components/top';
import { Form, Submit } from '@/components/client';
import { stopAction } from '../actions';
import { one } from '@/lib/db';

export const metadata: Metadata = { title: 'Stop the morning email', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function Stop({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const t = String((await searchParams).t ?? '').slice(0, 100);
  const b = t ? await one('select question, email, daily from briefs where token=$1', [t]) : null;
  return <><Top pub /><main className="wrap narrow section stack-lg">
    <h1>Morning brief</h1>
    {!b ? <p className="msg bad">This link is not valid any more.</p> : <div className="card stack">
      <p>This email goes to <b>{b.email}</b> for the search <b>“{b.question}”</b>.</p>
      {b.daily ? <Form action={stopAction}><input type="hidden" name="t" value={t} /><div><Submit busy="Stopping…">Stop this morning email</Submit></div></Form>
        : <p className="msg good">This morning email is already stopped.</p>}
      <p className="dim small">To change the time or the address, sign in and open Profile.</p>
    </div>}
  </main><Foot /></>;
}
