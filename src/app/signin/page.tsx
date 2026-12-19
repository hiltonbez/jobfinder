import Link from 'next/link';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Foot, Top } from '@/components/top';
import { Form, Submit } from '@/components/client';
import { signInAction } from '../actions';
import { me } from '@/lib/session';
export const metadata: Metadata = { title: 'Sign in', description: 'Sign in to JobFinder to see your matched jobs, ATS CV and LinkedIn review.', alternates: { canonical: '/signin' } };
export default async function SignIn({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  if (await me()) redirect('/start');
  const reset = (await searchParams).reset;
  return <><Top here="/signin" /><main className="wrap narrow section" style={{ maxWidth: 480 }}>
    <div className="stack-lg"><h1>Welcome back</h1>
      {reset && <p className="msg good" role="status">Your password has been changed. Sign in with your new password.</p>}
      <Form action={signInAction}>
        <label>Email address<input type="email" name="email" autoComplete="email" required /></label>
        <label>Password<input type="password" name="password" autoComplete="current-password" required /></label>
        <Submit busy="Signing in…">Sign in</Submit>
      </Form>
      <p className="dim">New here? <Link href="/signup">Create a free account</Link></p>
      <p className="dim"><Link href="/forgot">Forgot your password?</Link></p></div>
  </main><Foot /></>;
}
