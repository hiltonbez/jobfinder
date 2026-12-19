import type { Metadata } from 'next';
import { Foot, Top } from '@/components/top';
import { Form, Submit } from '@/components/client';
import { LinkedInReview } from '@/components/views';
import { linkedinAction } from '../actions';
import { ready } from '@/lib/session';

export const metadata: Metadata = { title: 'LinkedIn review', robots: { index: false } };
export default async function Li() {
  const { p } = await ready();
  return <><Top here="/linkedin" /><main className="wrap narrow section stack-lg">
    <div className="stack"><h1>Your LinkedIn to-do list</h1><p className="note">Work from the top. When you have made the changes, upload a new LinkedIn PDF under Profile and review again.</p></div>
    {p.linkedin ? <LinkedInReview r={p.linkedin} done={p.linkedin_done ?? []} /> : <p className="dim">No review yet.</p>}
    <Form action={linkedinAction}><div><Submit className="btn line" busy="Reviewing…">Review my LinkedIn again</Submit></div></Form>
  </main><Foot /></>;
}
