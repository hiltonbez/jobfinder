import Link from 'next/link';
import type { Metadata } from 'next';
import { Foot, Top } from '@/components/top';
import { Form, Submit } from '@/components/client';
import { resetAction } from '../actions';

export const metadata: Metadata = { title: 'Choose a new password', robots: { index: false }, referrer: 'no-referrer' };
export default async function Reset({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const t = (await searchParams).t ?? '';
  return <><Top pub /><main className="wrap narrow section" style={{ maxWidth: 480 }}>
    <div className="stack-lg"><h1>Choose a new password</h1>
      {t ? <Form action={resetAction}>
        <input type="hidden" name="t" value={t} />
        <label>New password <span className="dim">(at least 10 characters)</span><input type="password" name="next" autoComplete="new-password" required minLength={10} /></label>
        <label>New password again<input type="password" name="again" autoComplete="new-password" required minLength={10} /></label>
        <Submit busy="Saving…">Save my new password</Submit>
      </Form> : <p className="dim">This link is not complete. <Link href="/forgot">Ask for a new reset link</Link>.</p>}
    </div>
  </main><Foot /></>;
}
