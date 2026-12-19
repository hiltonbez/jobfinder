import type { Metadata } from 'next';
import { Foot, Top } from '@/components/top';
import { Form, Submit } from '@/components/client';
import { WantsFields } from '@/components/views';
import { reuploadAction, wantsAction } from '../actions';
import { ready } from '@/lib/session';
import { emptyExtracted } from '@/lib/types';

export const metadata: Metadata = { title: 'My job search profile', robots: { index: false } };
export default async function Profile() {
  const { p } = await ready();
  return <><Top here="/profile" /><main className="wrap narrow section stack-lg">
    <div className="stack"><h1>My job search</h1><p className="note">Change what you are looking for. Your next search uses these answers.</p></div>
    <Form action={wantsAction} className="stack-lg"><WantsFields w={p.wants} ex={{ ...emptyExtracted(), ...p.extracted }} /><div><Submit busy="Saving…">Save</Submit></div></Form>
    <div className="card stack"><h2>CV and LinkedIn</h2><p className="dim">Got a newer CV or updated LinkedIn? Upload them and we will read them again.</p><form action={reuploadAction}><Submit className="btn line">Upload a new CV or LinkedIn PDF</Submit></form></div>
  </main><Foot /></>;
}
