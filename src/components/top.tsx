import Link from 'next/link';
import { me } from '@/lib/session';
import { one } from '@/lib/db';

/** AiFundi's 3D mark (webp, png fallback; fixed size so nothing shifts while it loads). */
export function Mark() { return <picture className="mark"><source srcSet="/brand/aifundi-mark-3d.webp" type="image/webp" /><img src="/brand/aifundi-mark-3d.png" alt="" width={204} height={180} /></picture>; }
export async function Top({ here, pub }: { here?: string; pub?: boolean }) {
  const u = pub ? null : await me(), p = u ? await one('select step from profiles where user_id=$1', [u.id]) : null, done = (p?.step ?? 0) >= 5;
  const link = (href: string, t: string) => <Link href={href} aria-current={here === href ? 'page' : undefined}>{t}</Link>;
  return <header className="top"><div className="wrap">
    <Link href={u ? (done ? '/jobs' : '/start') : '/'} className="brand"><Mark /> JobFinder <small>by AiFundi</small></Link>
    <nav className="nav" aria-label="Main">
      {!u && <>{link('/#how', 'How it works')}{link('/signin', 'Sign in')}<Link href="/signup" className="btn small">Start free</Link></>}
      {u && done && <>{link('/ask', 'Find jobs')}{link('/jobs', 'My jobs')}{link('/cv', 'My CV')}{link('/tailor', 'Tailor CV')}{link('/linkedin', 'LinkedIn')}{link('/profile', 'Profile')}</>}
      {u && !done && <>{link('/build', 'Build a CV')}{link('/start', 'Setup')}</>}
      {u && link('/account', 'Account')}
      {u?.is_admin && link('/admin', 'Admin')}
    </nav>
  </div></header>;
}
export function Foot() {
  return <footer className="foot"><div className="wrap row between">
    <p>JobFinder is free and open source, made by <a href="https://aifundi.io">AiFundi</a> in South Africa.</p>
    <p className="row"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><a href="https://github.com/hiltonbez/jobfinder" rel="noopener">Source code</a></p>
  </div></footer>;
}
