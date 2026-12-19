import Link from 'next/link';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Foot, Top } from '@/components/top';
import { Form, Submit } from '@/components/client';
import { signUpAction } from '../actions';
import { me } from '@/lib/session';
export const metadata: Metadata = { title: 'Create your free account', description: 'Create a free JobFinder account with your email address and start your AI-assisted job search.', alternates: { canonical: '/signup' } };
export default async function SignUp() {
  if (await me()) redirect('/start');
  return <><Top /><main className="wrap narrow section" style={{ maxWidth: 480 }}>
    <div className="stack-lg"><div className="stack"><h1>Create your free account</h1><p className="dim">It takes a minute. No card, no adverts.</p></div>
      <Form action={signUpAction}>
        <label>Your first name<input type="text" name="name" autoComplete="given-name" required maxLength={80} /></label>
        <label>Email address<input type="email" name="email" autoComplete="email" required /></label>
        <label>Password <span className="dim">(at least 10 characters)</span><input type="password" name="password" autoComplete="new-password" required minLength={10} /></label>
        <label className="check"><input type="checkbox" name="agree" value="yes" required /> <span>I agree to the <Link href="/terms">terms</Link> and <Link href="/privacy">privacy notice</Link>.</span></label>
        <Submit busy="Creating your account…">Create account</Submit>
      </Form>
      <p className="dim">Already have an account? <Link href="/signin">Sign in</Link></p></div>
  </main><Foot /></>;
}
