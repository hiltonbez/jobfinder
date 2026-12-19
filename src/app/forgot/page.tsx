import Link from 'next/link';
import type { Metadata } from 'next';
import { Foot, Top } from '@/components/top';
import { Form, Submit } from '@/components/client';
import { forgotAction } from '../actions';
import { mailOn } from '@/lib/mail';

export const metadata: Metadata = { title: 'Forgot your password', robots: { index: false } };
export const dynamic = 'force-dynamic';
export default function Forgot() {
  return <><Top pub /><main className="wrap narrow section" style={{ maxWidth: 480 }}>
    <div className="stack-lg"><h1>Forgot your password?</h1>
      {mailOn() ? <>
        <p className="dim">Type the email address you signed up with. We will email you a link to choose a new password.</p>
        <Form action={forgotAction}>
          <label>Email address<input type="email" name="email" autoComplete="email" required /></label>
          <Submit busy="Sending…">Send me a reset link</Submit>
        </Form></>
        : <p className="dim">Contact the AiFundi team through <a href="https://aifundi.io">aifundi.io</a> from the email you signed up with, and we will help you back in.</p>}
      <p className="dim"><Link href="/signin">Back to sign in</Link></p></div>
  </main><Foot /></>;
}
