import type { Metadata } from 'next';
import { Foot, Top } from '@/components/top';
import { Form, Submit } from '@/components/client';
import { deleteAction, passwordAction, signOutAction } from '../actions';
import { signedIn } from '@/lib/session';
import { Allowance } from '@/components/allowance';

export const metadata: Metadata = { title: 'Account', robots: { index: false } };
export default async function Account() {
  const u = await signedIn();
  return <><Top here="/account" /><main className="wrap narrow section stack-lg">
    <div className="stack"><h1>Account</h1><p className="dim">Signed in as <b>{u.email}</b></p></div>
    <form action={signOutAction}><Submit className="btn line">Sign out</Submit></form>
    <Allowance userId={u.id} />
    <div className="card stack"><h2>Change password</h2>
      <Form action={passwordAction}>
        <label>Current password<input type="password" name="current" autoComplete="current-password" required /></label>
        <label>New password <span className="dim">(at least 10 characters)</span><input type="password" name="next" autoComplete="new-password" required minLength={10} /></label>
        <label>New password again<input type="password" name="again" autoComplete="new-password" required minLength={10} /></label>
        <div><Submit busy="Saving…">Change password</Submit></div>
      </Form></div>
    {!u.is_admin && <div className="card stack"><h2>Delete my account</h2><p className="dim">This deletes your account, CV text, LinkedIn text, answers and saved jobs straight away. It cannot be undone.</p>
      <Form action={deleteAction}>
        <label>Type your password to confirm<input type="password" name="password" autoComplete="current-password" required /></label>
        <div><Submit className="btn line" busy="Deleting…">Delete everything</Submit></div>
      </Form></div>}
  </main><Foot /></>;
}
